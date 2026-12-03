import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 8083);
const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const ADC_PATH = path.join(process.env.APPDATA || process.env.HOME || '', process.platform === 'win32' ? 'gcloud' : '.config/gcloud', 'application_default_credentials.json');

function resolveAdcQuotaProject() {
  try {
    if (!fs.existsSync(ADC_PATH)) return '';
    const adc = JSON.parse(fs.readFileSync(ADC_PATH, 'utf8'));
    return adc.quota_project_id || '';
  } catch {
    return '';
  }
}

const GCP_PROJECT = process.env.GOOGLE_CLOUD_PROJECT || resolveAdcQuotaProject();
const GCP_LOCATION = process.env.GOOGLE_CLOUD_LOCATION || 'global';
const USE_VERTEX_ADC = fs.existsSync(ADC_PATH) && Boolean(GCP_PROJECT);

const ai = USE_VERTEX_ADC
  ? new GoogleGenAI({ vertexai: true, project: GCP_PROJECT, location: GCP_LOCATION })
  : new GoogleGenAI({ apiKey: API_KEY });
console.log(`[CrimsonAssistant] Auth mode: ${USE_VERTEX_ADC ? `Vertex AI ADC (${GCP_PROJECT} / ${GCP_LOCATION})` : 'Gemini API Key'}`);

// Per-student sliding-window rate limiter (20 requests / minute)
const rateBuckets = new Map();
function isRateLimited(studentId) {
  const key = studentId || 'anon';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const hits = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= 20) return true;
  hits.push(now);
  rateBuckets.set(key, hits);
  return false;
}

// Layer 1: Academic domain allowlist & off-topic blocklist
const ALLOWED_ACADEMIC_PATTERNS = [
  /hola|buen[oa]s|saludo|hey|hi|hello|gracias|thanks|ayuda|help|que puedes hacer|what can you do/i,
  /horario|clase|clases|materia|materias|asignatura|asignaturas|curso|cursos|seccion|sección|schedule|class|course|section/i,
  /profesor|profesora|docente|maestro|maestra|instructor|teacher/i,
  /aula|aulas|salon|salón|edificio|recinto|campus|ubicacion|ubicación|mapa|donde|dónde|room|classroom|building|where|virt/i,
  /nota|notas|calificacion|calificación|calificaciones|parcial|parciales|examen|examenes|exámenes|final|finales|diferid|promedio|indice|índice|gpa|grade|grades|score|exam|midterm|p1|p2|pa|as/i,
  /credito|crédito|creditos|créditos|progreso|pensum|carrera|graduacion|graduación|tesis|monografico|monográfico|pasantia|pasantía|requisito|requisitos|credit|progress|major|degree|graduation|thesis/i,
  /retiro|retirar|retiros|inscripcion|inscripción|inscripciones|reinscripcion|reinscripción|preseleccion|preselección|reingreso|transferencia|oferta|cambio|cambios|inclusion|inclusión|withdraw|drop|registration|add/i,
  /calendario|fecha|fechas|feriado|feriados|evaluacion|evaluación|encuesta|plazo|limite|límite|semana|periodo|período|cuatrimestre|semestre|calendar|date|dates|holiday|deadline|term|aviso|avisos|announce/i,
  /balance|pendiente|vencido|deuda|pago|pagos|pagar|cuenta|financ|beca|recargo|dop|dinero|tuition|owe|fee|aid|account/i,
  /matricula|matrícula|expediente|perfil|estudiante|correo|telefono|teléfono|solicitud|solicitudes|proceso|procesos|record|student|profile|probus|unicda|harvard/i
];

const BLOCKED_OFFTOPIC_PATTERNS = [
  /hazme un ensayo|escribe un ensayo|redacta un ensayo|write an essay/i,
  /hazme la tarea|resuelve esta tarea|do my homework|solve this homework/i,
  /cuentame un chiste|cuéntame un chiste|tell me a joke/i,
  /receta de cocina|recipe for|quien gano el partido|quién ganó el partido|who won the game/i,
  /dame un codigo en|escribe un programa|write a python|write javascript|hackear|contraseña|password/i
];

function isAllowedAcademicQuery(message, enrolledCourses = []) {
  const clean = (message || '').trim();
  if (!clean) return false;

  for (const blocked of BLOCKED_OFFTOPIC_PATTERNS) {
    if (blocked.test(clean)) return false;
  }

  const lower = clean.toLowerCase();
  if (Array.isArray(enrolledCourses)) {
    for (const course of enrolledCourses) {
      const code = (course.code || course.codigo || '').toLowerCase();
      const title = (course.title || course.nombre || '').toLowerCase();
      if (code && lower.includes(code)) return true;
      if (title && title.length > 4 && lower.includes(title.slice(0, 8))) return true;
    }
  }

  return ALLOWED_ACADEMIC_PATTERNS.some((rx) => rx.test(clean));
}

function getOffTopicRejection(lang) {
  return lang === 'en'
    ? 'I can only answer questions about your **class schedule, classrooms, instructors, grades, GPA, pending balance, degree progress, and academic calendar**.'
    : 'Solo puedo responder consultas sobre tu **horario de clases, aulas, profesores, calificaciones, índice acumulado, balance pendiente, progreso de carrera y calendario académico**.';
}

// Layer 2: Grounded system instruction bound to student record
function buildSystemInstruction(studentContext, language, queryText = '') {
  const langLabel = language === 'en' ? 'English' : 'Spanish (Español)';
  const isProbus = Boolean(studentContext?.syncedFromProbus);
  const needsCalendar = /calendario|fecha|fechas|feriado|retiro|examen|exámen|parcial|final|evaluacion|evaluación|docente|reinscrip|preselec|inscrip|aviso|anuncio|2027|calendar|date|holiday|withdraw|exam|registration|announce/i.test(queryText);

  const structuredContext = {
    student: {
      firstNames: studentContext?.nombres || '',
      lastNames: studentContext?.apellidos || '',
      studentNumber: studentContext?.matricula || '',
      program: studentContext?.carrera || '',
      campus: studentContext?.recintoNombre || '',
      cumulativeGpa: studentContext?.indiceAcademico ?? null,
      approvedCredits: studentContext?.creditosAprobados ?? null,
      totalCredits: studentContext?.creditosTotales ?? null,
      currency: studentContext?.monedaEstudiante || 'DOP',
      pendingBalance: studentContext?.saldoPendiente ?? null,
      overdueBalance: studentContext?.saldoVencido ?? null
    },
    enrolledCourses: Array.isArray(studentContext?.materias)
      ? studentContext.materias.map((m) => ({
          code: m.code || m.codigo,
          title: m.title || m.nombre,
          section: m.section || m.seccion,
          instructor: m.instructor || m.profesor,
          days: m.days || m.dias,
          schedule: m.time || m.horario,
          classroom: m.facility || m.aula,
          credits: m.credits || m.creditos,
          p1: m.p1,
          p2: m.p2,
          pa: m.pa,
          as: m.as,
          finalScore: m.final,
          letterGrade: m.literal
        }))
      : [],
    ...(isProbus && needsCalendar && studentContext?.calendarioAdministrativo
      ? { administrativeCalendar: studentContext.calendarioAdministrativo }
      : {})
  };

  const todayStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return [
    `You are the official Academic Advisor Assistant for Crimson Portal. Always respond in ${langLabel}.`,
    'STRICT SCOPE RULES (MUST FOLLOW):',
    '1. ONLY answer questions about: the student\'s class schedule, enrolled courses, instructors, classrooms/campus locations, grades, cumulative GPA, credits/degree progress, financial balance, and official academic calendar dates (withdrawals, exams, teacher evaluations, holidays, registration).',
    '2. NEVER answer off-topic requests (no homework help, no essays, no general coding, no trivia, no jokes, no politics, no general chat). If asked anything outside academic advising, reply ONLY with a brief polite refusal explaining your academic scope.',
    '3. ONLY use facts present in the STUDENT_CONTEXT_JSON below. Never invent dates, courses, grades, or balances. If a specific datum is not in the JSON, clearly state it is not currently recorded in the portal.',
    '4. Be concise, clear, and well-structured using **bold** for key dates, course codes, classrooms, and figures. Do NOT use emojis.',
    `5. Today's reference date is ${todayStr}.`,
    '',
    'STUDENT_CONTEXT_JSON:',
    JSON.stringify(structuredContext)
  ].join('\n');
}

function withTimeout(promise, ms, label) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

// Layer 3: Fail-fast Gemini inference with minimal thinking budget
async function generateAcademicReply(queryText, studentContext, language) {
  const systemInstruction = buildSystemInstruction(studentContext, language, queryText);
  const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'];

  let lastError = null;

  for (const modelName of candidateModels) {
    try {
      const res = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: queryText,
          config: {
            systemInstruction,
            temperature: 0.15,
            maxOutputTokens: 900,
            thinkingConfig: { thinkingLevel: 'MINIMAL' }
          }
        }),
        8000,
        modelName
      );
      const text = res?.text || '';
      if (text.trim()) {
        return { text: text.trim(), model: modelName };
      }
    } catch (err) {
      lastError = err;
      console.warn(`[CrimsonAssistant] ${modelName} failed:`, err?.status || '', err?.message || err);
      if (err?.status === 401 || err?.status === 402 || err?.status === 403) break;
    }
  }

  throw lastError || new Error('No Gemini model responded.');
}

function applyCorsHeaders(req, res) {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
}

const server = http.createServer(async (req, res) => {
  applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/api/assistant/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      ok: true,
      service: 'crimson-assistant',
      mode: USE_VERTEX_ADC ? 'vertex-adc' : 'api-key',
      project: USE_VERTEX_ADC ? GCP_PROJECT : null,
      hasApiKey: Boolean(API_KEY)
    }));
    return;
  }

  if (req.method === 'POST' && req.url.startsWith('/api/assistant/chat')) {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
    });
    req.on('end', async () => {
      try {
        const body = JSON.parse(rawBody || '{}');
        const queryText = String(body.mensaje || body.message || '').trim();
        const language = body.idioma === 'en' || body.language === 'en' ? 'en' : 'es';
        const studentContext = body.contextoEstudiante || body.studentContext || {};
        const studentId = body.matricula || body.studentNumber || studentContext.matricula || 'anon';

        if (!queryText) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Empty message' }));
          return;
        }

        if (isRateLimited(studentId)) {
          res.writeHead(429, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            respuesta: language === 'en'
              ? 'Too many requests. Please wait a moment before asking another question.'
              : 'Has enviado muchas consultas seguidas. Espera unos segundos antes de preguntar de nuevo.'
          }));
          return;
        }

        if (!isAllowedAcademicQuery(queryText, studentContext.materias)) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            respuesta: getOffTopicRejection(language),
            blockedByGuardrail: true
          }));
          return;
        }

        const result = await generateAcademicReply(queryText, { ...studentContext, matricula: studentId }, language);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          respuesta: result.text,
          model: result.model
        }));
      } catch (err) {
        console.error('[CrimsonAssistant Error]', err?.message || err);
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: err?.message || 'Upstream Gemini error'
        }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`[CrimsonAssistant] Listening on http://localhost:${PORT}/api/assistant/chat`);
});
