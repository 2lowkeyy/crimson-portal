/**
 * Content script injected into https://academy.icda.edu.do/*
 * Extracts authenticated student profile, schedule, classrooms, GPA, balance,
 * and active term grades when sign-in was initiated from Crimson Portal (?fromPortal=true),
 * then forwards the payload to background.js for synchronization.
 */

(function () {
  'use strict';

  const ACADEMY_DB_API = 'https://academydb.icda.edu.do';
  const PROBUS_DAY_MAP = { 1: 'SU', 2: 'M', 3: 'T', 4: 'W', 5: 'TH', 6: 'F', 7: 'S' };

  let syncInProgress = false;
  let syncCompleted = false;

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('fromPortal') === 'true') {
    try {
      sessionStorage.setItem('probus_from_portal', 'true');
      chrome.storage.local.set({
        probusLoginPending: true,
        probusLoginRequestedAt: Date.now()
      });
    } catch {
      // ignore
    }
  }

  async function isPortalLoginRequested() {
    if (urlParams.get('fromPortal') === 'true') return true;
    try {
      if (sessionStorage.getItem('probus_from_portal') === 'true') return true;
    } catch {
      // ignore
    }
    try {
      const data = await chrome.storage.local.get(['probusLoginPending', 'probusLoginRequestedAt']);
      if (data && data.probusLoginPending) {
        const ageMs = Date.now() - Number(data.probusLoginRequestedAt || 0);
        if (ageMs < 15 * 60 * 1000) {
          return true;
        }
      }
    } catch {
      // ignore
    }
    return false;
  }

  function showMinimalBanner(text, isSuccess = false) {
    let banner = document.getElementById('myharvard-probus-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'myharvard-probus-banner';
      banner.style.cssText = [
        'position: fixed',
        'top: 14px',
        'right: 14px',
        'z-index: 2147483647',
        'background: #111827',
        'color: #ffffff',
        'padding: 11px 16px',
        'border-radius: 8px',
        'border-left: 4px solid #A51C30',
        'box-shadow: 0 10px 24px rgba(0,0,0,0.25)',
        'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        'font-size: 13px',
        'font-weight: 600',
        'max-width: 360px'
      ].join(';');
      document.body.appendChild(banner);
    }
    banner.style.borderLeftColor = isSuccess ? '#10b981' : '#A51C30';
    banner.textContent = text;
  }

  async function fetchProbus(path) {
    try {
      const response = await fetch(`${ACADEMY_DB_API}${path}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/json, text/plain, */*'
        }
      });
      if (!response.ok) return null;
      const text = await response.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    } catch {
      return null;
    }
  }

  function splitFullName(fullName) {
    const clean = (fullName || '').trim();
    if (!clean) return { nombres: 'Estudiante', apellidos: '' };
    const parts = clean.split(/\s+/);
    if (parts.length >= 4) {
      return { nombres: parts.slice(0, 2).join(' '), apellidos: parts.slice(2).join(' ') };
    }
    if (parts.length >= 2) {
      return { nombres: parts[0], apellidos: parts.slice(1).join(' ') };
    }
    return { nombres: clean, apellidos: '' };
  }

  function buildNormalizedMaterias(horarioRaw, notasRaw, seleccionadasRaw) {
    const notasByCode = new Map();
    if (Array.isArray(notasRaw)) {
      notasRaw.forEach((n) => {
        const code = (n.asigCodigo || n.codigo || '').trim().toUpperCase();
        if (code) notasByCode.set(code, n);
      });
    }

    if (Array.isArray(horarioRaw) && horarioRaw.length > 0) {
      return horarioRaw.map((item) => {
        const codigo = (item.codigo || item.asigCodigo || '').trim();
        const gradeEntry = notasByCode.get(codigo.toUpperCase());
        const sessions = Array.isArray(item.horario) ? item.horario : [];

        const dias = [];
        const aulasSet = new Set();
        const horasSet = new Set();
        let profesor = '';
        let recinto = '';

        sessions.forEach((s) => {
          const dayLabel = PROBUS_DAY_MAP[Number(s.id_dia)];
          if (dayLabel && !dias.includes(dayLabel)) dias.push(dayLabel);
          if (s.aula) aulasSet.add(String(s.aula).trim());
          if (s.desde && s.hasta) horasSet.add(`${String(s.desde).trim()} - ${String(s.hasta).trim()}`);
          if (!profesor && s.profesorNombre) profesor = String(s.profesorNombre).trim();
          if (!recinto && s.recinto) recinto = String(s.recinto).trim();
        });

        const califList = Array.isArray(gradeEntry?.calificacion) ? gradeEntry.calificacion : [];
        const p1 = Number(califList[0]?.caDeNota) || 0;
        const p2 = Number(califList[1]?.caDeNota) || 0;
        const pa = Number(califList[2]?.caDeNota) || 0;
        const as = Number(califList[3]?.caDeNota) || 0;
        const notaFinal = Number(gradeEntry?.notaFinal) || (p1 + p2 + pa + as);
        const literal = gradeEntry?.literal || 'SEL';

        const aulasJoined = Array.from(aulasSet).join(' / ') || 'Por asignar';
        const aulaFull = recinto ? `${aulasJoined} · ${recinto}` : aulasJoined;

        return {
          codigo,
          nombre: (item.asignatura || gradeEntry?.asigDescripcion || codigo).trim(),
          seccion: String(item.seccion ?? gradeEntry?.seccionId ?? '01'),
          modalidad: item.modulo || 'REGULAR',
          fechas: item.fechaInicio && item.fechaFinal ? `${item.fechaInicio} - ${item.fechaFinal}` : '',
          profesor: profesor || 'Docente Asignado',
          aula: aulaFull,
          dias: dias.length > 0 ? dias : ['M'],
          horario: Array.from(horasSet).join(' / ') || 'Horario por confirmar',
          creditos: Number(item.cr ?? gradeEntry?.cr ?? 3),
          syllabusUrl: item.syllabusUrl || null,
          p1,
          p2,
          pa,
          as,
          final: notaFinal,
          literal
        };
      });
    }

    if (Array.isArray(notasRaw) && notasRaw.length > 0) {
      return notasRaw.map((n) => {
        const califList = Array.isArray(n.calificacion) ? n.calificacion : [];
        const p1 = Number(califList[0]?.caDeNota) || 0;
        const p2 = Number(califList[1]?.caDeNota) || 0;
        const pa = Number(califList[2]?.caDeNota) || 0;
        const as = Number(califList[3]?.caDeNota) || 0;
        return {
          codigo: (n.asigCodigo || '').trim(),
          nombre: (n.asigDescripcion || '').trim(),
          seccion: String(n.seccionId || '01'),
          profesor: 'Docente Asignado',
          aula: 'Por asignar',
          dias: ['M'],
          horario: 'Por confirmar',
          creditos: Number(n.cr || 3),
          p1,
          p2,
          pa,
          as,
          final: Number(n.notaFinal) || (p1 + p2 + pa + as),
          literal: n.literal || 'SEL'
        };
      });
    }

    if (Array.isArray(seleccionadasRaw) && seleccionadasRaw.length > 0) {
      return seleccionadasRaw.map((m, idx) => ({
        codigo: m.codigo || `MAT-${idx + 1}`,
        nombre: m.asignatura || m.nombre || 'Asignatura',
        seccion: String(m.seccion || '01'),
        profesor: 'Docente Asignado',
        aula: 'Por asignar',
        dias: ['M'],
        horario: 'Por confirmar',
        creditos: Number(m.cr || m.creditos || 3),
        p1: 0,
        p2: 0,
        pa: 0,
        as: 0,
        final: 0,
        literal: 'SEL'
      }));
    }

    return [];
  }

  async function checkAndExtractProbusData() {
    if (syncInProgress || syncCompleted) return;

    const requested = await isPortalLoginRequested();
    if (!requested) return;

    const currentPath = window.location.pathname.toLowerCase();
    if (currentPath.includes('/login')) {
      return;
    }

    // Ya salió de /login -> consultar perfil autenticado real
    const perfil = await fetchProbus('/api/login/perfil');
    if (!perfil || typeof perfil !== 'object') {
      return;
    }

    syncInProgress = true;
    showMinimalBanner('Cargando tu cuenta en my.harvard...');

    const usuaNombre = perfil.usuaNombre || perfil.username || perfil.matricula || '';

    const [
      periodos,
      estudiantesHorario,
      dashboardEst,
      notasPeriodoActivo,
      materiasSeleccionadas,
      procesosActivos,
      datosPersonales
    ] = await Promise.all([
      fetchProbus('/api/estudiantes/horarios/periodos'),
      fetchProbus('/api/estudiantes/horarios/mi-horario/estudiante'),
      usuaNombre ? fetchProbus(`/api/dashboard/Estudiante/${encodeURIComponent(usuaNombre)}`) : Promise.resolve(null),
      fetchProbus('/api/estudiantes-calificaciones/NotasPeriodoActivo'),
      fetchProbus('/api/dashboard/Estudiante/MateriasSeleccionadas'),
      fetchProbus('/api/dashboard/Estudiante/Procesos-Activos'),
      fetchProbus('/api/seguridad/estudiantes-datos-personales')
    ]);

    const estHorarioObj = Array.isArray(estudiantesHorario) && estudiantesHorario.length > 0
      ? estudiantesHorario[0]
      : (estudiantesHorario && typeof estudiantesHorario === 'object' ? estudiantesHorario : {});

    const codigoEstudiante =
      estHorarioObj.codigo_Estudiante ||
      dashboardEst?.estudianteId ||
      perfil.estudianteId ||
      null;

    const matricula =
      estHorarioObj.matricula ||
      usuaNombre ||
      perfil.matricula ||
      '';

    const periodoActivoObj = Array.isArray(periodos)
      ? (periodos.find((p) => Number(p.estado) === 1) || periodos[0])
      : null;
    const periodoCodigo = periodoActivoObj?.periodo_Codigo || null;
    const periodoAlias = periodoActivoObj?.periodo_Alias || dashboardEst?.periodoActivo || '';

    let carrerasEst = [];
    if (codigoEstudiante) {
      const cRes = await fetchProbus(`/api/estudiantes/horarios/mi-horario/Carrera/${codigoEstudiante}`);
      if (Array.isArray(cRes)) carrerasEst = cRes;
    }

    const codigoCarrera = carrerasEst.length > 0 ? carrerasEst[0].codigo_Carrera : null;
    const carreraDescripcion =
      dashboardEst?.carrera?.carrDescripcion ||
      (carrerasEst.length > 0 ? carrerasEst[0].carrera_Descripcion : '') ||
      'Programa Académico';

    let horarioRaw = [];
    let progresoPorcentaje = null;
    if (codigoEstudiante && periodoCodigo && codigoCarrera) {
      const [hRes, pRes] = await Promise.all([
        fetchProbus(`/api/estudiantes/horarios/mi-horario/${codigoEstudiante}/${periodoCodigo}/${codigoCarrera}`),
        fetchProbus(`/api/estudiantes/horarios/progreso-carrera/${codigoCarrera}/${codigoEstudiante}`)
      ]);
      if (Array.isArray(hRes)) horarioRaw = hRes;
      if (typeof pRes === 'number' || (typeof pRes === 'string' && !isNaN(Number(pRes)))) {
        progresoPorcentaje = Math.round(Number(pRes));
      }
    }

    const fullName =
      estHorarioObj.estudianteNombres ||
      perfil.nombreCompleto ||
      perfil.nombres ||
      datosPersonales?.nombreCompleto ||
      matricula;
    const { nombres, apellidos } = splitFullName(fullName);

    const normalizedMaterias = buildNormalizedMaterias(horarioRaw, notasPeriodoActivo, materiasSeleccionadas);

    const carreraData = Array.isArray(dashboardEst?.carrera)
      ? dashboardEst.carrera[0]
      : (dashboardEst?.carrera || {});

    let creditosAprobados = Number(carreraData?.totalCredEjec ?? dashboardEst?.totalCredEjec ?? 0);
    let creditosTotales = Number(carreraData?.totalCreditos ?? dashboardEst?.totalCreditos ?? 0);
    let asignaturasAprobadas = Number(carreraData?.totalMatEjec ?? dashboardEst?.totalMatEjec ?? 0);
    let asignaturasTotal = Number(carreraData?.totalMaterias ?? dashboardEst?.totalMaterias ?? 0);

    // Respaldo DOM desde las tarjetas circulares de Probus (Asignaturas Aprobadas X/Y y Créditos Aprobados X/Y)
    if (!creditosAprobados || !creditosTotales) {
      const smallVals = Array.from(document.querySelectorAll('.circular-value.small-val'));
      smallVals.forEach((el, idx) => {
        const txt = (el.textContent || '').trim();
        const match = txt.match(/(\d+)\s*\/\s*(\d+)/);
        if (!match) return;
        const done = Number(match[1]);
        const total = Number(match[2]);
        const parentText = (el.closest('.flex, .py-2')?.textContent || '').toLowerCase();
        if (parentText.includes('crédito') || parentText.includes('credito') || idx === smallVals.length - 1) {
          if (!creditosAprobados && done > 0) creditosAprobados = done;
          if (!creditosTotales && total > 0) creditosTotales = total;
        } else if (parentText.includes('asignatura') || idx === 0) {
          if (!asignaturasAprobadas && done > 0) asignaturasAprobadas = done;
          if (!asignaturasTotal && total > 0) asignaturasTotal = total;
        }
      });
    }

    if (!creditosTotales || creditosTotales <= 0) {
      creditosTotales = 128;
    }
    if (!creditosAprobados && progresoPorcentaje != null && progresoPorcentaje > 0) {
      creditosAprobados = Math.round((progresoPorcentaje / 100) * creditosTotales);
    }

    let indiceAcademico = dashboardEst?.indiceAcademico?.esInIndice_Acumulado != null
      ? Number(Number(dashboardEst.indiceAcademico.esInIndice_Acumulado).toFixed(2))
      : 0;
    if (!indiceAcademico) {
      const domGpaEl = document.querySelector('.circular-value');
      if (domGpaEl) {
        const parsedGpa = parseFloat((domGpaEl.textContent || '').replace(/[^0-9.]/g, ''));
        if (!isNaN(parsedGpa)) indiceAcademico = Number(parsedGpa.toFixed(2));
      }
    }

    let monedaEstudiante = dashboardEst?.carrera?.moPaCodigo || 'DOP';
    let saldoPendiente = Number(dashboardEst?.balanceEstudiante ?? 0);
    let saldoVencido = Number(dashboardEst?.balanceEstudianteVencido ?? 0);

    if (!saldoPendiente) {
      const domPendingEl = document.querySelector('.finance-amount.info-text');
      if (domPendingEl) {
        const rawTxt = (domPendingEl.textContent || '').trim();
        const currMatch = rawTxt.match(/^([A-Z$]{2,4})/);
        if (currMatch) monedaEstudiante = currMatch[1];
        const numVal = parseFloat(rawTxt.replace(/[^0-9.]/g, ''));
        if (!isNaN(numVal)) saldoPendiente = numVal;
      }
    }
    if (!saldoVencido) {
      const domOverdueEl = document.querySelector('.finance-amount.error-text');
      if (domOverdueEl) {
        const numVal = parseFloat((domOverdueEl.textContent || '').replace(/[^0-9.]/g, ''));
        if (!isNaN(numVal)) saldoVencido = numVal;
      }
    }

    const payload = {
      perfil: {
        idEstudiante: codigoEstudiante,
        idPeriodo: periodoCodigo,
        idCarrera: codigoCarrera,
        usuarioId: perfil.usuarioId || null,
        sedeId: perfil.sedeId || 1,
        matricula,
        nombres,
        apellidos,
        nombreCompleto: fullName,
        email: datosPersonales?.correo || datosPersonales?.email || perfil.correo || perfil.email || `${matricula}@unicda.edu.do`,
        telefono: datosPersonales?.telefono || datosPersonales?.celular || '',
        carrera: carreraDescripcion,
        estatusEstudiante: dashboardEst?.carrera?.esEsDescripcion || 'ACTIVO',
        recinto: dashboardEst?.carrera?.sedeDescripcion || 'Distrito Nacional',
        recintoNombre: dashboardEst?.carrera?.sedeDescripcion || 'Distrito Nacional',
        periodo: periodoAlias || dashboardEst?.periodoActivo || '',
        indiceAcademico,
        creditosAprobados,
        creditosTotales,
        asignaturasAprobadas,
        asignaturasTotal,
        porcentajeProgreso: progresoPorcentaje != null
          ? progresoPorcentaje
          : (creditosTotales > 0 ? Math.round((creditosAprobados / creditosTotales) * 100) : 0),
        monedaEstudiante,
        saldoPendiente,
        saldoVencido
      },
      materias: normalizedMaterias,
      horario: horarioRaw,
      notasPeriodoActivo: Array.isArray(notasPeriodoActivo) ? notasPeriodoActivo : [],
      procesosActivos: Array.isArray(procesosActivos) ? procesosActivos : []
    };

    try {
      sessionStorage.removeItem('probus_from_portal');
    } catch {
      // ignore
    }

    syncCompleted = true;
    showMinimalBanner(`Listo, ${nombres}. Volviendo a my.harvard...`, true);

    chrome.runtime.sendMessage({
      type: 'PROBUS_SYNC_COMPLETE',
      payload
    });
  }

  setInterval(checkAndExtractProbusData, 900);
  checkAndExtractProbusData();
})();
