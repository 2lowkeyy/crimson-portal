import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { IconChevronRight } from '../../components/CrimsonIcons';
import { UNICDA_CALENDAR_2026_3, UNICDA_NEXT_TERM_2027_1 } from '../../data/academicCalendar';

// Helper to render **bold** segments cleanly without raw asterisks
const renderFormattedText = (text) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ fontWeight: 600, color: 'inherit' }}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
};

export const CrimsonAssistant = ({
  apiBase = 'http://localhost:8080/api',
  user,
  enrolledCourses = []
}) => {
  const { lang, td } = useLanguage();
  const isEn = lang === 'en';

  const activeUser = (user && user.nombres) ? user : {
    matricula: '2023-0145',
    nombres: 'Carlos',
    apellidos: 'Ramírez Peña',
    carrera: 'Ingeniería de Software',
    recintoNombre: 'Sede Central (Santo Domingo)',
    syncedFromProbus: false
  };
  const isProbusUser = Boolean(activeUser.syncedFromProbus);

  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const messagesContainerRef = useRef(null);

  const courseSummaryList = Array.isArray(enrolledCourses) && enrolledCourses.length > 0
    ? enrolledCourses.map(c => `${c.code} (${td(c.title)} · ${c.facility || 'A-101'})`).join(', ')
    : 'INF 510, INF 520';

  const getWelcomeMessage = (language) => {
    if (language === 'en') {
      return `Hello **${activeUser.nombres}**. I have your academic record (**ID: ${activeUser.matricula}**) and your active schedule (**${courseSummaryList}**) ready.\n\nYou can ask me about your current course grades, pending balance, schedule and classrooms, withdrawal deadlines, graduation requirements, or campus announcements.`;
    }
    return `Hola **${activeUser.nombres}**. Tengo listo tu expediente académico (**Matrícula: ${activeUser.matricula}**) y tu horario activo (**${courseSummaryList}**).\n\nPuedes consultarme sobre tus calificaciones actuales, balance pendiente, horario y aulas asignadas, fechas límite de retiro, requisitos de graduación o avisos de tu recinto.`;
  };

  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: getWelcomeMessage(lang)
    }
  ]);

  // Update the welcome message when language, user, or Probus-synced courses change
  useEffect(() => {
    setMessages(prev =>
      prev.map(m => (m.id === 'welcome' ? { ...m, text: getWelcomeMessage(lang) } : m))
    );
  }, [lang, activeUser.nombres, activeUser.matricula, activeUser.syncedFromProbus, courseSummaryList]);

  useEffect(() => {
    if (messages.length <= 1 && !loading) return;
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, loading]);

  const buildLocalResponse = (queryText, language) => {
    const lower = queryText.toLowerCase();
    const en = language === 'en';

    if (lower.includes('balance') || lower.includes('pendiente') || lower.includes('deuda') || lower.includes('pago') || lower.includes('pagar') || lower.includes('owe') || lower.includes('tuition')) {
      const curr = activeUser.monedaEstudiante || 'DOP';
      const pend = Number(activeUser.saldoPendiente ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const venc = Number(activeUser.saldoVencido ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return en
        ? `**Financial Account Status for ${activeUser.nombres} (${activeUser.matricula}):**\n\n• **Pending Balance:** **${curr} ${pend}**\n• **Overdue Balance:** **${curr} ${venc}**\n\nYou can review your charges or make a payment inside **Student Account**.`
        : `**Estado Financiero de ${activeUser.nombres} (${activeUser.matricula}):**\n\n• **Balance Pendiente:** **${curr} ${pend}**\n• **Balance Vencido:** **${curr} ${venc}**\n\nPuedes revisar tus movimientos o gestionar pagos en la sección **Cuenta Estudiantil**.`;
    }

    if (lower.includes('retiro') || lower.includes('retirar') || lower.includes('withdraw') || lower.includes('drop')) {
      if (isProbusUser) {
        return en
          ? `**Course Withdrawal Deadlines (UNICDA — September–December 2026):**\n\n• **Registration, changes, withdrawals & add-ins:** **September 05, 2026** (Week 1).\n• **Final Deadline for Course Withdrawal:** **November 14, 2026** (Week 11).\n• **Next Term (2027-1) changes/withdrawals begin:** **${UNICDA_NEXT_TERM_2027_1.cambiosRetirosEn}**.`
          : `**Fechas Límite de Retiro de Asignaturas (UNICDA — Septiembre–Diciembre 2026):**\n\n• **Cambios, retiros o inclusiones iniciales:** **05 de septiembre de 2026** (Semana 1).\n• **Fecha límite oficial de retiro de asignaturas:** **14 de noviembre de 2026** (Semana 11).\n• **Inicio de cambios, retiros o inclusiones para 2027-1:** **${UNICDA_NEXT_TERM_2027_1.cambiosRetirosEs}**.`;
      }
      return en
        ? `**Course Withdrawal Deadline (Term 2026-C3):**\n\nThe official deadline to withdraw from courses without academic penalty is **Friday, November 27, 2026 at 11:59 PM**.\n\n• **Process:** Submit your withdrawal request through your my.Harvard Student enrollment panel.\n• **Academic Impact:** Withdrawn courses appear with a **W** status and do not affect your cumulative GPA.`
        : `**Fecha Límite de Retiro de Asignaturas (Periodo 2026-C3):**\n\nEl plazo oficial para retirar asignaturas sin penalidad académica vence el **viernes 27 de noviembre de 2026 a las 11:59 PM**.\n\n• **Proceso:** Solicita el retiro desde tu panel de inscripción en my.Harvard.\n• **Impacto Académico:** Las materias retiradas quedan en condición **W** y no afectan tu índice acumulado.`;
    }

    if (isProbusUser && (lower.includes('examen') || lower.includes('exámen') || lower.includes('parcial') || lower.includes('diferid') || lower.includes('final') || lower.includes('exam') || lower.includes('midterm'))) {
      return en
        ? `**Official Exam Dates (UNICDA — September–December 2026):**\n\n• **1st Partial Exams:** **September 28 – October 03, 2026** (Make-up request deadline: **October 09** · Grade entry: **October 05–10**).\n• **2nd Partial Exams:** **November 02 – 07, 2026** (Make-up request deadline: **November 14** · Grade entry: **November 10–14**).\n• **Final Exams:** **November 30 – December 05, 2026** (Final make-up requests begin during this week).\n• **Deadline for Entering & Submitting Final Grades:** **December 09, 2026**.\n• **2027-1 Last Day of Final Exams:** **${UNICDA_NEXT_TERM_2027_1.ultimoDiaFinalesEn}**.`
        : `**Calendario de Evaluaciones y Exámenes (UNICDA — Septiembre–Diciembre 2026):**\n\n• **1ras Evaluaciones Parciales:** **28 septiembre – 03 octubre 2026** (Límite solicitud diferido: **09 octubre** · Digitación notas: **05–10 octubre**).\n• **2das Evaluaciones Parciales:** **02 – 07 noviembre 2026** (Límite solicitud diferido: **14 noviembre** · Digitación notas: **10–14 noviembre**).\n• **Evaluaciones Finales:** **30 noviembre – 05 diciembre 2026** (Inicio solicitud de evaluación final diferida).\n• **Fecha límite digitación, firma y entrega de notas finales:** **09 de diciembre de 2026**.\n• **Último día de exámenes finales 2027-1:** **${UNICDA_NEXT_TERM_2027_1.ultimoDiaFinalesEs}**.`;
    }

    if (isProbusUser && (lower.includes('evaluacion') || lower.includes('evaluación') || lower.includes('docente') || lower.includes('encuesta') || lower.includes('teacher'))) {
      return en
        ? `**Teacher Evaluations (UNICDA — September–December 2026):**\n\n• **Begins:** **October 26 – 31, 2026** (Week 9).\n• **Deadline:** **December 05, 2026** (Week 14).`
        : `**Evaluación Docente (UNICDA — Septiembre–Diciembre 2026):**\n\n• **Inicio de evaluación docente:** **26 – 31 de octubre de 2026** (Semana 9).\n• **Fecha límite de evaluación docente:** **05 de diciembre de 2026** (Semana 14).`;
    }

    if (isProbusUser && (lower.includes('reinscrip') || lower.includes('preselec') || lower.includes('inscrip') || lower.includes('oferta') || lower.includes('2027') || lower.includes('reingreso') || lower.includes('transfer') || lower.includes('registration'))) {
      return en
        ? `**Registration & Pre-Registration for 2027-1 (UNICDA Calendar):**\n\n• **Reinstatement & Credit Transfer begins:** **November 16 – 21, 2026**.\n• **2027-1 Course Offerings & Online Pre-Registration:** **November 23 – 28, 2026**.\n• **Registration (Reinscripción):** **${UNICDA_NEXT_TERM_2027_1.reinscripcionEn}**.\n• **Reinstated & Transfer Students Registration:** **${UNICDA_NEXT_TERM_2027_1.reingresantesEn}**.\n• **Classes Begin & Late Registration (with late fee):** **${UNICDA_NEXT_TERM_2027_1.inicioDocenciaEn}**.`
        : `**Preselección y Reinscripción para 2027-1 (Calendario UNICDA):**\n\n• **Inicio de reingreso y transferencia para 2027-1:** **16 – 21 de noviembre de 2026**.\n• **Publicación de Oferta Académica 2027-1 e inicio de preselección en línea:** **23 – 28 de noviembre de 2026**.\n• **Reinscripción:** **${UNICDA_NEXT_TERM_2027_1.reinscripcionEs}**.\n• **Inscripción para reingresantes y transferidos:** **${UNICDA_NEXT_TERM_2027_1.reingresantesEs}**.\n• **Inicio de docencia, cambios/retiros e inscripciones tardías con recargo:** **${UNICDA_NEXT_TERM_2027_1.inicioDocenciaEs}**.`;
    }

    if (isProbusUser && (lower.includes('feriado') || lower.includes('holiday') || lower.includes('calendario') || lower.includes('calendar') || lower.includes('fecha') || lower.includes('fechas'))) {
      const keyDates = UNICDA_CALENDAR_2026_3.filter(e =>
        ['feriado', 'retiro', 'examen', 'evaluacion', 'inscripcion', 'notas'].includes(e.category)
      ).slice(4).map(e => `• **${en ? e.dateEn : e.dateEs}:** ${en ? e.titleEn : e.titleEs}`).join('\n');
      return en
        ? `**UNICDA Administrative Calendar (September – December 2026):**\n\n${keyDates}\n\n• **2027-1 Registration:** **${UNICDA_NEXT_TERM_2027_1.reinscripcionEn}** · **Classes Begin:** **${UNICDA_NEXT_TERM_2027_1.inicioDocenciaEn}**.`
        : `**Calendario Administrativo UNICDA (Septiembre – Diciembre 2026):**\n\n${keyDates}\n\n• **Reinscripción 2027-1:** **${UNICDA_NEXT_TERM_2027_1.reinscripcionEs}** · **Inicio de Docencia:** **${UNICDA_NEXT_TERM_2027_1.inicioDocenciaEs}**.`;
    }

    if (lower.includes('maestro') || lower.includes('profesor') || lower.includes('docente') || lower.includes('instructor') || lower.includes('teacher')) {
      const profLines = (Array.isArray(enrolledCourses) && enrolledCourses.length > 0 ? enrolledCourses : []).map(
        c => `• **${c.code} — ${td(c.title)}:** **${c.instructor || (en ? 'To be assigned' : 'Por asignar')}**`
      ).join('\n');
      return en
        ? `**Instructors for Your Enrolled Courses (${activeUser.nombres} · ${activeUser.matricula}):**\n\n${profLines || 'No courses currently enrolled.'}`
        : `**Profesores de tus Asignaturas Seleccionadas (${activeUser.nombres} · ${activeUser.matricula}):**\n\n${profLines || 'No hay asignaturas inscritas actualmente.'}`;
    }

    if (lower.includes('horario') || lower.includes('aula') || lower.includes('schedule') || lower.includes('classroom') || lower.includes('materia') || lower.includes('asignatura') || lower.includes('probus')) {
      const lines = (Array.isArray(enrolledCourses) && enrolledCourses.length > 0 ? enrolledCourses : []).map(
        c => `• **${c.code} — ${td(c.title)}**\n  ${en ? 'Instructor' : 'Profesor'}: **${c.instructor}** · ${en ? 'Schedule' : 'Horario'}: **${(c.days || []).join('/')} ${c.time}** · ${en ? 'Classroom' : 'Aula'}: **${c.facility || 'A-101'}**`
      ).join('\n\n');
      return en
        ? `**Schedule & Classrooms for ${activeUser.nombres} (${activeUser.matricula}):**\n\n${lines}`
        : `**Horario y Aulas de ${activeUser.nombres} (${activeUser.matricula}):**\n\n${lines}`;
    }

    if (lower.includes('nota') || lower.includes('calificacion') || lower.includes('calificación') || lower.includes('promedio') || lower.includes('grade') || lower.includes('gpa')) {
      const gradeLines = (Array.isArray(enrolledCourses) && enrolledCourses.length > 0 ? enrolledCourses : []).map(c => {
        if (c.fromProbus) {
          const p1 = c.p1 ?? 0;
          const p2 = c.p2 ?? 0;
          const pa = c.pa ?? 0;
          const as = c.as ?? 0;
          const tot = Number((Number(p1) + Number(p2) + Number(pa) + Number(as)).toFixed(1));
          return en
            ? `• **${c.code} — ${td(c.title)}** (${c.instructor})\n  P1(20): **${p1}** · P2(20): **${p2}** · PA(30): **${pa}** · AS(30): **${as}** · **Accumulated: ${tot} pts (${c.literal || 'SEL'})**`
            : `• **${c.code} — ${td(c.title)}** (${c.instructor})\n  P1(20): **${p1}** · P2(20): **${p2}** · PA(30): **${pa}** · AS(30): **${as}** · **Acumulado: ${tot} pts (${c.literal || 'SEL'})**`;
        }
        const p1 = c.p1 ?? 28.5;
        const p2 = c.p2 ?? 27.0;
        const fin = c.final ?? 35.0;
        const tot = Number((Number(p1) + Number(p2) + Number(fin)).toFixed(1));
        return en
          ? `• **${c.code} — ${td(c.title)}**\n  Midterm 1: **${p1}** · Midterm 2: **${p2}** · Final Exam: **${fin}** · **Total: ${tot} / 100**`
          : `• **${c.code} — ${td(c.title)}**\n  1er Parcial: **${p1}** · 2do Parcial: **${p2}** · Examen Final: **${fin}** · **Total: ${tot} / 100**`;
      }).join('\n\n');

      const gpaVal = activeUser.indiceAcademico ?? 0;
      const creditsVal = activeUser.creditosAprobados ?? 0;
      const totalCreditsVal = activeUser.creditosTotales || 128;
      const pctVal = activeUser.porcentajeProgreso ?? (totalCreditsVal > 0 ? Math.round((creditsVal / totalCreditsVal) * 100) : 0);

      return en
        ? `**Active Term Grades (${activeUser.periodo || 'Current Term'}) for ${activeUser.nombres} ${activeUser.apellidos} (${activeUser.matricula}):**\n\n${gradeLines || 'No courses currently enrolled.'}\n\nDegree progress: **${pctVal}%** (**${creditsVal} / ${totalCreditsVal} credits**) · Cumulative GPA: **${gpaVal} / 4.00**.`
        : `**Notas del Período Activo (${activeUser.periodo || 'Período Actual'}) de ${activeUser.nombres} ${activeUser.apellidos} (${activeUser.matricula}):**\n\n${gradeLines || 'No hay asignaturas inscritas actualmente.'}\n\nProgreso de la carrera: **${pctVal}%** (**${creditsVal} / ${totalCreditsVal} créditos**) · Índice acumulado: **${gpaVal} / 4.00**.`;
    }

    if (lower.includes('graduacion') || lower.includes('graduación') || lower.includes('requisito') || lower.includes('graduat') || lower.includes('requirement')) {
      return en
        ? `**Graduation Requirements (${td(activeUser.carrera)}):**\n\n1. **Curriculum Completion:** Complete all **210 academic credits** in your degree plan.\n2. **Professional Internship:** Complete and certify **400 hours** of industry internship.\n3. **Capstone Thesis:** Defend your final degree project with a minimum score of **80 / 100**.\n4. **Community Service:** Complete **60 hours** of university community outreach.\n5. **Financial Clearance:** Have no pending balances with the Bursar or University Library.`
        : `**Requisitos de Graduación (${td(activeUser.carrera)}):**\n\n1. **Aprobación del Pensum:** Completar el 100% de los **210 créditos académicos** de la carrera.\n2. **Pasantía Profesional:** Cumplir y certificar **400 horas** de práctica profesional.\n3. **Proyecto de Grado:** Sustentación aprobada con calificación mínima de **80 / 100**.\n4. **Servicio Comunitario:** 60 horas de labor social universitaria.\n5. **Solvencia Administrativa:** Estar al día con biblioteca, laboratorios y finanzas.`;
    }

    if (lower.includes('aviso') || lower.includes('santiago') || lower.includes('santo domingo') || lower.includes('recinto') || lower.includes('announce') || lower.includes('campus')) {
      if (isProbusUser) {
        return en
          ? `**Upcoming Dates — UNICDA Administrative Calendar (2026-3):**\n\n• **Nov 23 – 28, 2026:** Posting of 2027-1 courses, online pre-registration & final exams calendar.\n• **Nov 27, 2026:** Holiday — Thanksgiving Day.\n• **Nov 30 – Dec 05, 2026:** **Final Exams** & thesis submission / teacher evaluation deadline (**Dec 05**).\n• **Dec 09, 2026:** Deadline for entering and submitting final grades.\n• **Dec 11, 2026 – Jan 16, 2027:** Registration for 2027-1 (**Classes begin Jan 11, 2027**).`
          : `**Próximas Fechas — Calendario Administrativo UNICDA (2026-3):**\n\n• **23 – 28 noviembre 2026:** Publicación de Oferta Académica 2027-1, preselección en línea y calendario de exámenes finales.\n• **27 noviembre 2026:** Feriado — Día de Acción de Gracias.\n• **30 noviembre – 05 diciembre 2026:** **Evaluaciones Finales** y fecha límite de evaluación docente y entrega de trabajos de grado (**05 diciembre**).\n• **09 diciembre 2026:** Fecha límite para digitación, firma y entrega de notas finales.\n• **11 diciembre 2026 – 16 enero 2027:** Reinscripción para 2027-1 (**Inicio de docencia: 11 enero 2027**).`;
      }
      return en
        ? `**Campus Announcements:**\n\n• **Main Campus (Santo Domingo):** Final exam schedules for Term 2026-C3 are now posted. Assessments in Building A begin on **December 10**.\n• **Santiago Campus:** The Technology & Cloud Systems Symposium will take place this Wednesday at 10:00 AM in **STI-101 (Innovation Hall)**.`
        : `**Avisos Oficiales de Recintos:**\n\n• **Sede Central (Santo Domingo):** El calendario de exámenes finales del periodo 2026-C3 ya está disponible. Las evaluaciones en el Edificio A inician el **10 de diciembre**.\n• **Recinto Santiago:** El Simposio de Sistemas y Computación en la Nube se celebrará este miércoles a las 10:00 AM en el aula **STI-101 (Aula Multiuso)**.`;
    }

    return en
      ? `I can assist you with your **current grades and GPA**, **course withdrawal deadlines**, **graduation requirements**, **classroom locations**, and **campus announcements**. Select one of the topics above or type your specific question.`
      : `Puedo asistirte con tus **calificaciones actuales y promedio**, **fechas límite de retiro de materias**, **requisitos de graduación**, **ubicación de aulas** y **avisos de tu recinto**. Selecciona una de las opciones superiores o escribe tu consulta específica.`;
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const payload = {
        matricula: activeUser.matricula,
        mensaje: text,
        idioma: lang,
        contextoEstudiante: {
          nombres: activeUser.nombres,
          apellidos: activeUser.apellidos,
          carrera: activeUser.carrera,
          recintoNombre: activeUser.recintoNombre,
          indiceAcademico: activeUser.indiceAcademico,
          creditosAprobados: activeUser.creditosAprobados,
          creditosTotales: activeUser.creditosTotales,
          monedaEstudiante: activeUser.monedaEstudiante,
          saldoPendiente: activeUser.saldoPendiente,
          saldoVencido: activeUser.saldoVencido,
          syncedFromProbus: isProbusUser,
          materias: enrolledCourses,
          calendarioAdministrativo: isProbusUser
            ? { periodo: '2026-3', eventos: UNICDA_CALENDAR_2026_3, proximoPeriodo2027_1: UNICDA_NEXT_TERM_2027_1 }
            : null
        }
      };

      const endpoints = [
        'http://localhost:8083/api/assistant/chat',
        `${apiBase}/assistant/chat`
      ];

      let data = null;
      for (const endpoint of endpoints) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 22000);
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          if (res.ok) {
            const json = await res.json();
            if (json && json.respuesta) {
              data = json;
              break;
            }
          }
        } catch {
          clearTimeout(timeoutId);
          // try next endpoint
        }
      }

      if (data && data.respuesta) {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'assistant',
          text: data.respuesta
        }]);
      } else {
        throw new Error('Use localized response');
      }
    } catch {
      const reply = buildLocalResponse(text, lang);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'assistant',
        text: reply
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSendMessage();
  };

  const suggestionCards = isEn ? [
    {
      title: 'Withdrawal Deadlines',
      desc: 'Check the last day to drop or withdraw from courses this term.',
      q: 'When is the course withdrawal deadline for this term?'
    },
    {
      title: 'Current Grades & GPA',
      desc: 'Review your midterm scores, final grades, and cumulative GPA.',
      q: 'What are my current grades and cumulative GPA?'
    },
    {
      title: 'Graduation Requirements',
      desc: 'See required credits, internship hours, and thesis policies.',
      q: 'What are the official graduation requirements for my program?'
    },
    {
      title: 'Campus Announcements',
      desc: 'View upcoming exam dates and notices for Santo Domingo & Santiago.',
      q: 'Are there any active announcements for my campus?'
    }
  ] : [
    {
      title: 'Retiro de Asignaturas',
      desc: 'Consulta la fecha límite para retirar materias en este periodo.',
      q: '¿Hasta cuándo tengo fecha para retirar asignaturas este cuatrimestre?'
    },
    {
      title: 'Calificaciones y Promedio',
      desc: 'Revisa tus notas de parciales, examen final e índice acumulado.',
      q: '¿Cuáles son mis calificaciones registradas y promedio acumulado?'
    },
    {
      title: 'Requisitos de Graduación',
      desc: 'Verifica los créditos requeridos, horas de pasantía y proyecto de grado.',
      q: '¿Cuáles son los requisitos oficiales de graduación para mi carrera?'
    },
    {
      title: 'Avisos del Recinto',
      desc: 'Consulta fechas de exámenes finales y comunicados de tu campus.',
      q: '¿Hay avisos o fechas importantes vigentes para mi recinto?'
    }
  ];

  return (
    <div style={{ animation: 'menuFadeIn 0.25s ease' }}>
      {/* Title (Exact typography matching Search Courses) */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h1 style={{
          fontSize: '1.75rem',
          fontWeight: 700,
          color: '#111827',
          margin: 0,
          letterSpacing: '-0.02em'
        }}>
          {isEn ? 'Crimson Assistant' : 'Asistente Crimson'}
        </h1>

        <div style={{
          fontSize: '0.875rem',
          color: '#4b5563',
          background: '#ffffff',
          padding: '0.45rem 1rem',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          {isEn ? 'Student:' : 'Estudiante:'}{' '}
          <strong style={{ color: '#111827' }}>
            {activeUser.nombres} {activeUser.apellidos}
          </strong>{' '}
          <span style={{ color: '#6b7280' }}>({activeUser.matricula})</span> ·{' '}
          <span style={{ color: '#A51C30', fontWeight: 600 }}>{td(activeUser.recintoNombre)}</span>
        </div>
      </div>

      {/* 4 Quick Topic Cards (Exact Harvard card style matching Course Catalog) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {suggestionCards.map((card, idx) => (
          <div
            key={idx}
            onClick={() => handleSendMessage(card.q)}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.25rem 1.35rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#c7d2fe';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem'
              }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                  {card.title}
                </span>
                <IconChevronRight size={16} color="#9ca3af" />
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: 0, lineHeight: 1.45 }}>
                {card.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Conversation Card */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        display: 'flex',
        flexDirection: 'column',
        height: '460px',
        overflow: 'hidden',
        marginBottom: '1.25rem'
      }}>
        {/* Message Thread */}
        <div
          ref={messagesContainerRef}
          style={{
            flex: 1,
            padding: '1.75rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}
        >
          {messages.map(msg => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                {!isUser && (
                  <div style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '6px',
                    background: '#A41034',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    H
                  </div>
                )}

                <div style={{
                  maxWidth: '74%',
                  borderRadius: '10px',
                  padding: '1rem 1.25rem',
                  fontSize: '0.9375rem',
                  lineHeight: 1.6,
                  color: isUser ? '#ffffff' : '#111827',
                  background: isUser ? '#A41034' : '#f9fafb',
                  border: isUser ? 'none' : '1px solid #e5e7eb',
                  whiteSpace: 'pre-line'
                }}>
                  {renderFormattedText(msg.text)}
                </div>

                {isUser && (
                  <div style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: '#111827',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    {activeUser.nombres ? activeUser.nombres[0] : 'C'}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '6px',
                background: '#A41034',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.75rem',
                flexShrink: 0
              }}>
                H
              </div>
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '0.75rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#A41034',
                  animation: 'typingBounce 1.4s infinite ease-in-out'
                }} />
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#A41034',
                  animation: 'typingBounce 1.4s infinite ease-in-out 0.2s'
                }} />
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#A41034',
                  animation: 'typingBounce 1.4s infinite ease-in-out 0.4s'
                }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Unified Harvard Input Bar (Exact 56px bar matching Search Courses) */}
      <form
        onSubmit={handleFormSubmit}
        style={{
          background: '#ffffff',
          borderRadius: '8px',
          border: isInputFocused ? '1px solid #A41034' : '1px solid #d1d5db',
          boxShadow: isInputFocused ? '0 0 0 1px #A41034, 0 2px 6px rgba(164,16,52,0.1)' : '0 1px 3px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          height: '56px',
          padding: '6px 8px',
          gap: '0',
          transition: 'all 0.2s ease'
        }}
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            disabled={loading}
            placeholder={
              isEn
                ? 'Ask a question about your grades, registration dates, or academic policies...'
                : 'Escribe una pregunta sobre tus calificaciones, fechas de retiro o procesos académicos...'
            }
            style={{
              border: 'none',
              width: '100%',
              fontSize: '0.95rem',
              color: '#111827',
              padding: '6px 0',
              outline: 'none',
              background: 'transparent'
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !inputMessage.trim()}
          className="btn-crimson"
          style={{
            height: '44px',
            padding: '0 24px',
            borderRadius: '6px',
            fontSize: '0.9375rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: (!inputMessage.trim() || loading) ? '#9ca3af' : '#A41034',
            border: 'none',
            color: '#ffffff',
            cursor: (!inputMessage.trim() || loading) ? 'not-allowed' : 'pointer'
          }}
        >
          <span>{isEn ? 'Send' : 'Enviar'}</span>
        </button>
      </form>
    </div>
  );
};
