import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HarvardShield, IconChevronRight, IconSearch } from './CrimsonIcons';
import { CampusLocator } from '../features/campus/CampusLocator';
import { CrimsonAssistant } from '../features/assistant/CrimsonAssistant';

export const StudentDashboard = ({
  user,
  onUpdateAvatar,
  initialSection,
  onNavigateToCourseSearch,
  enrolledCourses,
  onUpdateEnrolledCourses,
  apiBase = 'http://localhost:8080/api'
}) => {
  const { lang, td } = useLanguage();
  const isEn = lang === 'en';
  const role = user?.role || 'student';
  const avatarInputRef = useRef(null);

  // Default to 'student-home' when student logs in!
  const getDefaultSection = (currentRole) => {
    if (currentRole === 'professor') return 'prof-sessions';
    if (currentRole === 'admin') return 'admin-students';
    return 'student-home';
  };

  const [activeSection, setActiveSection] = useState(() => {
    if (initialSection && initialSection !== 'portal' && initialSection !== 'courses') {
      if (initialSection === 'locator') return 'student-geo';
      if (initialSection === 'assistant') return 'student-advising';
      if (initialSection === 'academic') return 'student-grades';
      return initialSection;
    }
    return getDefaultSection(role);
  });

  useEffect(() => {
    if (initialSection === 'locator') setActiveSection('student-geo');
    else if (initialSection === 'assistant') setActiveSection('student-advising');
    else if (initialSection === 'academic') setActiveSection('student-grades');
    else setActiveSection(getDefaultSection(role));
  }, [role, initialSection]);

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result && onUpdateAvatar) {
        onUpdateAvatar(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Enrollments & Waitlists states (Images 1, 7, 8, 9)
  const [enrollmentTermTab, setEnrollmentTermTab] = useState('spring');
  const [openEnrollmentMenu, setOpenEnrollmentMenu] = useState(null);
  const [dropModalCourse, setDropModalCourse] = useState(null);
  const [swapModalCourse, setSwapModalCourse] = useState(null);
  const [swapTargetCode, setSwapTargetCode] = useState('COMPSCI 124');
  const [localEnrolledList, setLocalEnrolledList] = useState([
    {
      id: 'enr-1',
      code: 'INF 510',
      title: 'Ingeniería de Software II',
      component: 'Lecture',
      instructor: 'David J. Malan',
      initials: 'DM',
      school: 'Harvard',
      facility: 'A-101 · Edificio A',
      session: 'Full Term',
      dates: 'Jan. 26, 2026 - Apr. 29, 2026',
      days: ['M', 'W'],
      time: '9:00am - 10:15am',
      enrolledCount: '18 / 45',
      gradingBasis: 'Letter Grades',
      credits: '4.0',
      discussion: {
        code: 'D001',
        days: ['W'],
        time: '3:00pm - 4:15pm',
        facility: 'A-202 · Edificio A'
      }
    },
    {
      id: 'enr-2',
      code: 'INF 520',
      title: 'Arquitectura de Microservicios',
      component: 'Lecture',
      instructor: 'James Waldo',
      initials: 'JW',
      school: 'Harvard',
      facility: 'B-105 · Edificio B',
      session: 'Full Term',
      dates: 'Jan. 26, 2026 - Apr. 29, 2026',
      days: ['T', 'TH'],
      time: '1:30pm - 2:45pm',
      enrolledCount: 'No Limit',
      gradingBasis: 'Letter Grades',
      credits: '4.0',
      discussion: null
    }
  ]);

  const enrolledList = enrolledCourses || localEnrolledList;
  const setEnrolledList = onUpdateEnrolledCourses || setLocalEnrolledList;

  // Student Grade History sub-state (Image 4 & Image 6 Unofficial Transcript modal)
  const [gradeYearTab, setGradeYearTab] = useState('this-year');
  const [transcriptModalOpen, setTranscriptModalOpen] = useState(false);
  const [transcriptType, setTranscriptType] = useState('');
  const [expandedHistoryCode, setExpandedHistoryCode] = useState('INF 510');
  const [selectedGeoClassroom, setSelectedGeoClassroom] = useState(null);

  // Student Account sub-state (Image 2 & 4)
  const [accountTermFilter, setAccountTermFilter] = useState('single');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [accountPaid, setAccountPaid] = useState(false);

  // Financial Aid sub-state (Image 5)
  const [finAidYearTab, setFinAidYearTab] = useState('current');
  const [budgetExpanded, setBudgetExpanded] = useState(true);
  const [finAidModalType, setFinAidModalType] = useState(null);

  // Forms & Documents sub-state (Image 3)
  const [formsSearch, setFormsSearch] = useState('');
  const [activeFormModal, setActiveFormModal] = useState(null);
  const [formNotes, setFormNotes] = useState('');
  const [showFormsHistory, setShowFormsHistory] = useState(false);
  const [submittedFormsHistory, setSubmittedFormsHistory] = useState([
    {
      id: 'frm-101',
      titleEn: 'Enrollment Verification Certificate',
      titleEs: 'Certificación Oficial de Inscripción',
      date: 'Nov 10, 2026',
      statusEn: 'Approved',
      statusEs: 'Aprobado'
    }
  ]);

  // Contact Info sub-state (Image 9)
  const [openMenuId, setOpenMenuId] = useState(null);
  const [contactAddresses, setContactAddresses] = useState([
    { id: 'addr-1', typeEn: 'Physical Location', typeEs: 'Ubicación Física', val: 'Av. Abraham Lincoln #210, Santo Domingo, DN 10148', preferred: true },
    { id: 'addr-2', typeEn: 'Permanent', typeEs: 'Permanente', val: 'Harvard Yard, Cambridge, MA 02138', preferred: false },
    { id: 'addr-3', typeEn: 'Mailing', typeEs: 'Postal', val: 'Av. Abraham Lincoln #210, Santo Domingo, DN 10148', preferred: false }
  ]);
  const [contactPhone, setContactPhone] = useState('(809) 555-1636');
  const [editContactModal, setEditContactModal] = useState(null);

  // What-If Report modal state (Image 10)
  const [whatIfOpen, setWhatIfOpen] = useState(false);
  const [whatIfTargetMajor, setWhatIfTargetMajor] = useState('cs-ai');
  const [expandedProgressReq, setExpandedProgressReq] = useState('core');

  // Professor states (Persisted in localStorage so Student Grade History updates live!)
  const [selectedCourseCode, setSelectedCourseCode] = useState('INF-510');
  const [profNotice, setProfNotice] = useState('');
  const [rosterGrades, setRosterGrades] = useState(() => {
    try {
      const saved = localStorage.getItem('harvard_roster_grades');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [
      { id: 1, matricula: '2023-0145', nombre: 'Carlos Ramírez Peña', recinto: 'Sede Central (Santo Domingo)', p1: 28.5, p2: 27.0, final: 35.0 },
      { id: 2, matricula: '2023-0890', nombre: 'Laura Gómez Méndez', recinto: 'Recinto Santiago', p1: 29.0, p2: 28.5, final: 37.5 },
      { id: 3, matricula: '2024-0012', nombre: 'María Santos Ventura', recinto: 'Sede Central (Santo Domingo)', p1: 25.0, p2: 26.0, final: 33.0 },
      { id: 4, matricula: '2023-0412', nombre: 'Alejandro Ruiz Díaz', recinto: 'Sede Central (Santo Domingo)', p1: 22.0, p2: 24.5, final: 29.0 }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('harvard_roster_grades', JSON.stringify(rosterGrades));
    } catch {
      // ignore
    }
  }, [rosterGrades]);

  // Dynamic User-Synchronized Completed Courses & Academic Metrics
  const userMatricula = user?.matricula || '2023-0145';
  const isNewRegisteredUser = Boolean(user?.createdAt);
  const isLaura = userMatricula === '2023-0890';

  const completedCoursesForUser = isNewRegisteredUser
    ? []
    : [
        {
          title: 'Introduction to Computer Science',
          code: 'CS 50',
          session: isEn ? 'Full Term' : 'Periodo Completo',
          instructor: 'David J. Malan',
          credits: 4,
          basis: isEn ? 'Letter Graded' : 'Calificación por Letra',
          grade: 'A',
          points: 4.0
        },
        {
          title: 'Estructuras de Datos y Algoritmos',
          code: 'COMPSCI 124',
          session: isEn ? 'Full Term' : 'Periodo Completo',
          instructor: 'Michael Mitzenmacher',
          credits: 4,
          basis: isEn ? 'Letter Graded' : 'Calificación por Letra',
          grade: 'A',
          points: 4.0
        },
        {
          title: 'Cálculo Vectorial y Multivariable',
          code: 'MAT 220',
          session: isEn ? 'Full Term' : 'Periodo Completo',
          instructor: 'Alexander Rush',
          credits: 4,
          basis: isEn ? 'Letter Graded' : 'Calificación por Letra',
          grade: isLaura ? 'A' : 'B+',
          points: isLaura ? 4.0 : 3.33
        },
        {
          title: 'Ethics & Technology in Society',
          code: 'GENED 1042',
          session: isEn ? 'Full Term' : 'Periodo Completo',
          instructor: 'James Waldo',
          credits: 4,
          basis: isEn ? 'Letter Graded' : 'Calificación por Letra',
          grade: 'A-',
          points: 3.67
        }
      ];

  const parsedTotalCr = Number(user?.creditosTotales);
  const totalRequiredCredits = (!isNaN(parsedTotalCr) && parsedTotalCr > 0) ? parsedTotalCr : 128;
  const parsedTakenCr = Number(user?.creditosAprobados);
  const takenCredits = (user?.creditosAprobados !== undefined && user?.creditosAprobados !== null && !isNaN(parsedTakenCr))
    ? parsedTakenCr
    : isNewRegisteredUser ? 0 : isLaura ? 56 : 40;
  const inProgressCredits = enrolledList.reduce((acc, c) => acc + (parseFloat(c.credits) || 0), 0);
  const totalProgressCredits = Math.min(totalRequiredCredits, takenCredits + inProgressCredits);
  const neededCredits = Math.max(0, totalRequiredCredits - totalProgressCredits);

  const isProbusFinance = Boolean(user?.syncedFromProbus);
  const financeCurrency = user?.monedaEstudiante || 'DOP';
  const pendingBalanceNum = isProbusFinance ? Number(user?.saldoPendiente ?? 0) : 64.0;
  const overdueBalanceNum = isProbusFinance ? Number(user?.saldoVencido ?? 0) : 0.0;
  const overdueRatioPct = pendingBalanceNum > 0
    ? Math.min(100, Math.round((overdueBalanceNum / pendingBalanceNum) * 100))
    : 0;
  const formatMoney = (val) => {
    const formatted = Number(val || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return isProbusFinance ? `${financeCurrency} ${formatted}` : `$${formatted}`;
  };

  const getLiveGradeForCourse = (courseCode) => {
    const cleanCode = (courseCode || '').replace('-', ' ').toUpperCase();
    const matchedEnrolled = enrolledList.find(
      c => (c.code || '').replace('-', ' ').toUpperCase() === cleanCode
    );
    if (
      matchedEnrolled &&
      typeof matchedEnrolled.p1 === 'number' &&
      typeof matchedEnrolled.p2 === 'number'
    ) {
      const paVal = typeof matchedEnrolled.pa === 'number' ? matchedEnrolled.pa : 0;
      const asVal = typeof matchedEnrolled.as === 'number' ? matchedEnrolled.as : 0;
      const finVal = typeof matchedEnrolled.final === 'number'
        ? matchedEnrolled.final
        : (matchedEnrolled.p1 + matchedEnrolled.p2 + paVal + asVal);
      return {
        p1: matchedEnrolled.p1,
        p2: matchedEnrolled.p2,
        pa: paVal,
        as: asVal,
        final: finVal,
        literal: matchedEnrolled.literal || 'SEL',
        isProbusScale: Boolean(matchedEnrolled.fromProbus),
        attendance: matchedEnrolled.attendance || 96
      };
    }

    const studentRosterRow =
      rosterGrades.find(r => r.matricula === userMatricula) || rosterGrades[0];
    if (cleanCode === 'INF 510' && studentRosterRow) {
      return {
        p1: Number(studentRosterRow.p1),
        p2: Number(studentRosterRow.p2),
        final: Number(studentRosterRow.final),
        attendance: 96
      };
    }
    const presets = {
      'INF 520': { p1: 28.0, p2: 27.5, final: 36.0, attendance: 98 },
      'COMPSCI 124': { p1: 29.0, p2: 28.0, final: 37.0, attendance: 95 },
      'COMPSCI 181': { p1: 27.5, p2: 27.0, final: 35.0, attendance: 94 },
      'NEUROBIO 215': { p1: 27.0, p2: 26.5, final: 34.5, attendance: 93 },
      'CS 50': { p1: 29.5, p2: 29.0, final: 38.5, attendance: 100 }
    };
    return presets[cleanCode] || { p1: 28.0, p2: 27.0, final: 35.0, attendance: 95 };
  };

  const letterToGpaPoints = (letter) => {
    const map = { A: 4.0, 'A-': 3.67, 'B+': 3.33, B: 3.0, 'B-': 2.67, 'C+': 2.33, C: 2.0, D: 1.0 };
    return map[letter] ?? 3.7;
  };

  const computedGpa = (() => {
    if (user?.syncedFromProbus && typeof user?.indiceAcademico === 'number' && user.indiceAcademico > 0) {
      return Number(user.indiceAcademico).toFixed(2);
    }
    const completedPts = completedCoursesForUser.map(c => c.points);
    const activePts = enrolledList.map(c => {
      const g = getLiveGradeForCourse(c.code);
      const tot = Number((g.p1 + g.p2 + g.final).toFixed(1));
      const letGr = tot >= 93 ? 'A' : tot >= 90 ? 'A-' : tot >= 87 ? 'B+' : tot >= 83 ? 'B' : 'B-';
      return letterToGpaPoints(letGr);
    });
    const allPts = [...completedPts, ...activePts];
    if (allPts.length === 0) return '4.000';
    const avg = allPts.reduce((a, b) => a + b, 0) / allPts.length;
    return avg.toFixed(3);
  })();

  const progressRatio = totalRequiredCredits > 0 ? totalProgressCredits / totalRequiredCredits : 0;
  const academicLevelLabel =
    progressRatio >= 0.75
      ? (isEn ? 'Senior' : 'Cuarto Año')
      : progressRatio >= 0.5
      ? (isEn ? 'Junior' : 'Tercer Año')
      : progressRatio >= 0.25
      ? (isEn ? 'Sophomore' : 'Segundo Año')
      : (isEn ? 'First-Year' : 'Primer Año');

  const [attendanceDate, setAttendanceDate] = useState('2026-11-22');
  const [attendanceRoster, setAttendanceRoster] = useState([
    { id: 1, matricula: '2023-0145', nombre: 'Carlos Ramírez Peña', status: 'Present', rate: 96 },
    { id: 2, matricula: '2023-0890', nombre: 'Laura Gómez Méndez', status: 'Present', rate: 100 },
    { id: 3, matricula: '2024-0012', nombre: 'María Santos Ventura', status: 'Late', rate: 89 },
    { id: 4, matricula: '2023-0412', nombre: 'Alejandro Ruiz Díaz', status: 'Present', rate: 92 }
  ]);

  // Admin states
  const [adminStudents, setAdminStudents] = useState([
    { id: 1, matricula: '2023-0145', nombres: 'Carlos', apellidos: 'Ramírez Peña', carrera: 'Ingeniería de Software', email: 'carlos.ramirez@my.harvard.edu', recintoNombre: 'Sede Central (Santo Domingo)', activo: true },
    { id: 2, matricula: '2023-0890', nombres: 'Laura', apellidos: 'Gómez Méndez', carrera: 'Ingeniería de Sistemas', email: 'laura.gomez@my.harvard.edu', recintoNombre: 'Recinto Santiago', activo: true },
    { id: 3, matricula: '2024-0012', nombres: 'María', apellidos: 'Santos Ventura', carrera: 'Ingeniería de Software', email: 'm.santos@my.harvard.edu', recintoNombre: 'Sede Central (Santo Domingo)', activo: true },
    { id: 4, matricula: '2023-0412', nombres: 'Alejandro', apellidos: 'Ruiz Díaz', carrera: 'Ciencias de la Computación', email: 'a.ruiz@my.harvard.edu', recintoNombre: 'Sede Central (Santo Domingo)', activo: true }
  ]);
  const [adminSearch, setAdminSearch] = useState('');
  const [newStudentModal, setNewStudentModal] = useState(false);
  const [adminNotice, setAdminNotice] = useState('');
  const [formEstudiante, setFormEstudiante] = useState({
    matricula: '2026-0195',
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '809-555-0140',
    carrera: 'Ingeniería de Software',
    recintoId: 1
  });

  const announcements = user?.syncedFromProbus
    ? [
        {
          id: 'unicda-1',
          titleEn: 'Online Pre-Registration & 2027-1 Course Offerings',
          titleEs: 'Oferta Académica 2027-1 y Preselección en Línea',
          campus: 'UNICDA · Semana 13',
          date: '23 – 28 nov 2026',
          descEn: 'Posting of final exams calendar, 2027-1 course offerings, and start of online course pre-registration. Holiday on Nov 27 (Thanksgiving Day).',
          descEs: 'Publicación de calendario de exámenes finales, Oferta Académica 2027-1 e inicio de preselección en línea. Feriado el 27 de noviembre (Día de Acción de Gracias).'
        },
        {
          id: 'unicda-2',
          titleEn: 'Final Exams & Teacher Evaluation Deadline',
          titleEs: 'Evaluaciones Finales y Límite de Evaluación Docente',
          campus: 'UNICDA · Semana 14',
          date: '30 nov – 05 dic 2026',
          descEn: 'Final exams and requests for final make-up exams. Deadline for teacher evaluations and thesis submissions is December 05, 2026.',
          descEs: 'Evaluaciones finales e inicio de solicitud de evaluación final diferida. Fecha límite para evaluación docente y entrega de trabajos de grado: 05 de diciembre.'
        },
        {
          id: 'unicda-3',
          titleEn: 'Final Grades Submission & 2027-1 Registration',
          titleEs: 'Entrega de Notas Finales y Reinscripción 2027-1',
          campus: 'UNICDA · Semana 15 / 2027-1',
          date: '09 dic – 16 ene 2027',
          descEn: 'Final grades deadline: December 09. Registration for 2027-1: December 11, 2026 – January 16, 2027. Classes begin January 11, 2027.',
          descEs: 'Fecha límite de digitación y entrega de notas finales: 09 de diciembre. Reinscripción 2027-1: 11 dic 2026 – 16 ene 2027. Inicio de docencia: 11 de enero 2027.'
        }
      ]
    : [
    {
      id: 1,
      titleEn: 'Final Exam Schedule Posted — Term 2026-C3',
      titleEs: 'Calendario de Exámenes Finales Publicado — Periodo 2026-C3',
      campus: 'Sede Central (Santo Domingo)',
      date: 'Nov 20, 2026',
      descEn: 'Final assessments in Building A and Building B will take place between December 10 and December 18, 2026.',
      descEs: 'Las evaluaciones finales en el Edificio A y Edificio B se realizarán entre el 10 y el 18 de diciembre de 2026.'
    },
    {
      id: 2,
      titleEn: 'Course Withdrawal Deadline Reminder',
      titleEs: 'Recordatorio de Fecha Límite de Retiro de Asignaturas',
      campus: 'Recinto Santiago',
      date: 'Nov 18, 2026',
      descEn: 'The last day to withdraw from a Fall / 2026-C3 course without academic penalty is Friday, November 27 at 11:59 PM.',
      descEs: 'El último día para retirar asignaturas del periodo 2026-C3 sin penalidad académica es el viernes 27 de noviembre a las 11:59 PM.'
    }
  ];

  useEffect(() => {
    if (role === 'admin') {
      fetch(`${apiBase}/academic/estudiantes`)
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            setAdminStudents(data);
          }
        })
        .catch(() => {});
    }
  }, [role, apiBase]);

  const handleCreateStudentAdmin = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${apiBase}/academic/estudiantes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formEstudiante)
      });
    } catch {
      // fallback local update
    }
    const created = {
      id: Date.now(),
      ...formEstudiante,
      recintoNombre: formEstudiante.recintoId === 1 ? 'Sede Central (Santo Domingo)' : 'Recinto Santiago',
      activo: true
    };
    setAdminStudents(prev => [created, ...prev]);
    setNewStudentModal(false);
    setAdminNotice(
      isEn
        ? `Student ${created.nombres} ${created.apellidos} (${created.matricula}) registered.`
        : `Estudiante ${created.nombres} ${created.apellidos} (${created.matricula}) registrado correctamente.`
    );
    setFormEstudiante({
      matricula: `2026-0${Math.floor(200 + Math.random() * 700)}`,
      nombres: '',
      apellidos: '',
      email: '',
      telefono: '809-555-0140',
      carrera: 'Ingeniería de Software',
      recintoId: 1
    });
    setTimeout(() => setAdminNotice(''), 4000);
  };

  // Sidebar Menu Configurations per Role
  const studentMenu = [
    { key: 'student-home', label: isEn ? 'Home' : 'Inicio', icon: 'home' },
    { key: 'student-enrollments', label: isEn ? 'Enrollments & Waitlists' : 'Inscripciones y Espera', icon: 'ribbon' },
    { key: 'student-grades', label: isEn ? 'Course & Grade History' : 'Historial de Cursos y Notas', icon: 'doc' },
    { key: 'student-progress', label: isEn ? 'Academic Progress' : 'Progreso Académico', icon: 'chart' },
    { key: 'student-advising', label: isEn ? 'Advising' : 'Asesoría Académica', icon: 'users' },
    { key: 'student-geo', label: isEn ? 'Classrooms & Campus' : 'Aulas y Campus', icon: 'pin' },
    { key: 'student-account', label: isEn ? 'Student Account' : 'Cuenta Estudiantil', icon: 'dollar' },
    { key: 'student-finaid', label: isEn ? 'Financial Aid' : 'Asistencia Financiera', icon: 'aid' },
    { key: 'student-forms', label: isEn ? 'Forms & Documents' : 'Formularios y Documentos', icon: 'folder' },
    { key: 'student-contact', label: isEn ? 'Contact Information' : 'Información de Contacto', icon: 'id' }
  ];

  const professorMenu = [
    { key: 'prof-sessions', label: isEn ? 'My Class Sessions' : 'Mis Sesiones de Clase', icon: 'home' },
    { key: 'prof-grades', label: isEn ? 'Student Grades' : 'Calificaciones de Estudiantes', icon: 'doc' },
    { key: 'prof-attendance', label: isEn ? 'Student Attendance' : 'Asistencia de Estudiantes', icon: 'chart' },
    { key: 'student-geo', label: isEn ? 'Assigned Classrooms' : 'Ubicación de Aulas', icon: 'pin' },
    { key: 'student-advising', label: isEn ? 'Faculty AI Assistant' : 'Asistente Docente IA', icon: 'users' }
  ];

  const adminMenu = [
    { key: 'admin-students', label: isEn ? 'Student Directory' : 'Directorio de Estudiantes', icon: 'users' },
    { key: 'admin-classrooms', label: isEn ? 'Campus & Classrooms' : 'Recintos y Aulas', icon: 'pin' },
    { key: 'admin-transcripts', label: isEn ? 'Grade Records Audit' : 'Auditoría de Notas', icon: 'doc' },
    { key: 'admin-announcements', label: isEn ? 'Campus Announcements' : 'Avisos Institucionales', icon: 'ribbon' }
  ];

  const activeMenu = role === 'professor' ? professorMenu : role === 'admin' ? adminMenu : studentMenu;

  const renderSidebarIcon = (type) => {
    switch (type) {
      case 'home':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        );
      case 'ribbon':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="8" r="6" />
            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
          </svg>
        );
      case 'doc':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
        );
      case 'chart':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        );
      case 'users':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        );
      case 'pin':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        );
      case 'dollar':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
            <line x1="12" y1="6" x2="12" y2="18" />
          </svg>
        );
      case 'aid':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        );
      case 'folder':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
        );
      default:
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="2" />
            <line x1="15" y1="8" x2="17" y2="8" />
            <line x1="15" y1="12" x2="17" y2="12" />
            <line x1="7" y1="16" x2="17" y2="16" />
          </svg>
        );
    }
  };

  const calculateLetterGrade = (total) => {
    if (total >= 93) return 'A';
    if (total >= 90) return 'A-';
    if (total >= 87) return 'B+';
    if (total >= 83) return 'B';
    if (total >= 80) return 'B-';
    if (total >= 75) return 'C+';
    if (total >= 70) return 'C';
    return 'D';
  };

  const allDaysList = ['SU', 'M', 'T', 'W', 'TH', 'F', 'S'];

  return (
    <div style={{
      display: 'flex',
      minHeight: 'calc(100vh - 56px)',
      background: '#ffffff'
    }}>
      {/* Hidden input for uploading profile photo */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarFileChange}
        style={{ display: 'none' }}
      />

      {/* Left Sidebar */}
      <aside style={{
        width: '260px',
        background: '#f5f5f5',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        {/* Top Profile Header inside Sidebar */}
        <div style={{
          padding: '1.25rem 1.25rem 1.15rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '14px'
        }}>
          <div
            onClick={() => avatarInputRef.current?.click()}
            title={isEn ? 'Click avatar to change photo' : 'Haz clic en el avatar para cambiar foto'}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              overflow: 'hidden',
              cursor: 'pointer',
              position: 'relative',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
            }}
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.nombres}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <HarvardShield size={24} />
            )}
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{
              fontSize: '0.9rem',
              fontWeight: 700,
              color: '#111827',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {user?.nombres} {user?.apellidos}
            </div>
            <div style={{
              fontSize: '0.75rem',
              color: '#6b7280',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {td(user?.carrera || 'Bachelor of Arts')}
            </div>
            <div style={{ marginTop: '5px' }}>
              <span style={{
                display: 'inline-block',
                padding: '2px 9px',
                borderRadius: '9999px',
                background: '#e5e7eb',
                color: '#374151',
                fontSize: '0.7rem',
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}>
                HUID: {user?.matricula || '2023-0145'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {activeMenu.map(item => {
            const isActive = activeSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveSection(item.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: '0.625rem 0.85rem',
                  borderRadius: '6px',
                  border: 'none',
                  background: isActive ? '#e4e4e7' : 'transparent',
                  color: '#111827',
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 600 : 500,
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease'
                }}
              >
                <span style={{ color: isActive ? '#111827' : '#4b5563', display: 'flex', alignItems: 'center' }}>
                  {renderSidebarIcon(item.icon)}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        padding: '2.25rem 3rem 4rem',
        maxWidth: '1180px',
        width: '100%'
      }}>
        {/* ============================================================
            ROLE 1: STUDENT VIEWS
           ============================================================ */}

        {/* 1.1 STUDENT: Home (Default landing view on Login!) */}
        {activeSection === 'student-home' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student Home' : 'Inicio Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Overview' : 'Resumen General'}
              </span>
            </div>

            {/* Profile & Welcome Banner with Photo Upload */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem',
              marginBottom: '1.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div
                  onClick={() => avatarInputRef.current?.click()}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.nombres}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <HarvardShield size={32} />
                  )}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                      {user?.nombres} {user?.apellidos}
                    </h1>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>
                    {td(user?.carrera || 'Ingeniería de Software')} · {td(user?.recintoNombre || 'Sede Central (Santo Domingo)')} · HUID: <strong>{user?.matricula}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateToCourseSearch}
                className="btn-crimson"
                style={{
                  background: '#A41034',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.6rem 1.25rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Search Courses ›' : 'Buscar Cursos ›'}
              </button>
            </div>

            {/* 3 Quick Status Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1.25rem',
              marginBottom: '2rem'
            }}>
              <div
                onClick={() => setActiveSection('student-progress')}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '1.35rem 1.5rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>
                  {isEn ? 'Degree Progress' : 'Progreso de Grado'}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                  {totalProgressCredits} / {totalRequiredCredits} {isEn ? 'Credits' : 'Créditos'}
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#A41034', fontWeight: 600 }}>
                  {typeof user?.porcentajeProgreso === 'number' && user.syncedFromProbus
                    ? (isEn
                        ? `${user.porcentajeProgreso}% Completed · ${takenCredits} Taken ›`
                        : `${user.porcentajeProgreso}% Completado · ${takenCredits} Aprobados ›`)
                    : (isEn
                        ? `${takenCredits} Taken · ${inProgressCredits} In Progress ›`
                        : `${takenCredits} Aprobados · ${inProgressCredits} En Curso ›`)}
                </div>
              </div>

              <div
                onClick={() => setActiveSection('student-grades')}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '1.35rem 1.5rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>
                  {isEn ? 'Cumulative GPA' : 'Índice Acumulado'}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                  {computedGpa}
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#A41034', fontWeight: 600 }}>
                  {isEn ? 'View Course & Grade History ›' : 'Ver Historial de Notas ›'}
                </div>
              </div>

              <div
                onClick={() => setActiveSection('student-account')}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '1.35rem 1.5rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>
                  {isEn ? 'Pending Balance' : 'Balance Pendiente'}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                  {accountPaid ? formatMoney(0) : formatMoney(pendingBalanceNum)}
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#A41034', fontWeight: 600 }}>
                  {isEn ? 'Manage Account & Payments ›' : 'Gestionar Cuenta y Pagos ›'}
                </div>
              </div>
            </div>

            {/* Active Enrolled Courses */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem',
              marginBottom: '1.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {isEn ? 'Current Enrollments — Term 2026-C3' : 'Asignaturas Inscritas — Periodo 2026-C3'}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('student-enrollments')}
                  style={{ background: 'none', border: 'none', color: '#A41034', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  {isEn ? 'Manage Enrollments ›' : 'Gestionar Inscripciones ›'}
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {enrolledList.map(course => (
                  <div
                    key={course.id}
                    style={{
                      padding: '1.15rem 1.35rem',
                      borderRadius: '10px',
                      border: '1px solid #e5e7eb',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: '#A41034', fontSize: '0.9rem' }}>{course.code}</span>
                        <span style={{ fontWeight: 700, color: '#111827', fontSize: '0.95rem' }}>{td(course.title)}</span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                        {course.instructor} · {course.time} · {course.facility}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGeoClassroom(course.facility);
                          setActiveSection('student-geo');
                        }}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          padding: '6px 12px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: '#374151',
                          cursor: 'pointer'
                        }}
                      >
                        {isEn ? 'Locate Classroom' : 'Ubicar Aula'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedHistoryCode(course.code);
                          setGradeYearTab('this-year');
                          setActiveSection('student-grades');
                        }}
                        style={{
                          background: '#f9fafb',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          padding: '6px 12px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: '#A41034',
                          cursor: 'pointer'
                        }}
                      >
                        {isEn ? 'View Grades' : 'Ver Notas'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Announcements Card */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem'
            }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 1rem 0' }}>
                {isEn ? 'Institutional Announcements' : 'Avisos Institucionales'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {announcements.map(ann => (
                  <div
                    key={ann.id}
                    style={{
                      padding: '1rem 1.25rem',
                      borderRadius: '8px',
                      background: '#f9fafb',
                      border: '1px solid #e5e7eb'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>
                        {isEn ? ann.titleEn : ann.titleEs}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>{ann.date}</span>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
                      {isEn ? ann.descEn : ann.descEs}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 1.2 STUDENT: Enrollments & Waitlists (Exact Replica of Images 1, 7, 8, 9) */}
        {activeSection === 'student-enrollments' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student Home' : 'Inicio Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Enrollments & Waitlists' : 'Inscripciones y Lista de Espera'}
              </span>
            </div>

            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 1.25rem 0' }}>
              {isEn ? 'Enrollments & Waitlists' : 'Inscripciones y Lista de Espera'}
            </h1>

            {/* Spring / Fall Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem' }}>
              {[
                { k: 'spring', l: isEn ? 'Spring' : 'Primavera' },
                { k: 'fall', l: isEn ? 'Fall' : 'Otoño' }
              ].map(t => {
                const active = enrollmentTermTab === t.k;
                return (
                  <button
                    key={t.k}
                    type="button"
                    onClick={() => setEnrollmentTermTab(t.k)}
                    style={{
                      background: active ? '#ffffff' : 'transparent',
                      border: active ? '1px solid #e5e7eb' : 'none',
                      borderBottom: active ? '3px solid #A41034' : 'none',
                      borderRadius: '6px',
                      padding: '0.5rem 1.15rem',
                      fontSize: '0.84rem',
                      fontWeight: active ? 700 : 500,
                      color: active ? '#A41034' : '#374151',
                      cursor: 'pointer'
                    }}
                  >
                    {t.l}
                  </button>
                );
              })}
            </div>

            {/* Waitlists Card Section (Image 1) */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem',
              marginBottom: '1.5rem'
            }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 1rem 0' }}>
                {isEn ? 'Waitlists' : 'Lista de Espera'}
              </h2>

              <div style={{
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '1.25rem 1.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827' }}>
                      {isEn ? 'Machine Learning & Artificial Intelligence' : 'Aprendizaje Automático e Inteligencia Artificial'}
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#f3f4f6', fontSize: '0.72rem', fontWeight: 600, color: '#374151' }}>
                      COMPSCI 181
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#fdf2f4', fontSize: '0.72rem', fontWeight: 600, color: '#A41034' }}>
                      {isEn ? 'Lecture' : 'Teórica'}
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: '0.8125rem', color: '#4b5563', marginBottom: '0.875rem' }}>
                  Alexander Rush · Harvard · Northwest B103
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1.3fr 1.3fr 1.1fr 1fr',
                  gap: '1rem',
                  fontSize: '0.8125rem',
                  color: '#4b5563',
                  alignItems: 'center'
                }}>
                  <div>
                    <div>{isEn ? 'Full Term' : 'Periodo Completo'}</div>
                    <div style={{ marginTop: '4px' }}>Jan. 26, 2026 - Apr. 29, 2026</div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                      {allDaysList.map(d => {
                        const sel = d === 'M' || d === 'W';
                        return (
                          <span
                            key={d}
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              border: sel ? '1.5px solid #111827' : '1px solid #e5e7eb',
                              color: sel ? '#111827' : '#9ca3af',
                              fontWeight: sel ? 700 : 400,
                              fontSize: '0.65rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {d}
                          </span>
                        );
                      })}
                    </div>
                    <div>3:00pm - 4:15pm</div>
                  </div>

                  <div>
                    <div>{isEn ? 'Enrolled:' : 'Inscritos:'} <strong style={{ color: '#111827' }}>0 / 0</strong></div>
                    <div style={{ marginTop: '4px' }}>
                      {isEn ? 'Waitlist:' : 'En espera:'} <strong style={{ color: '#111827' }}>1 / 20</strong>{' '}
                      <span style={{ padding: '1px 6px', borderRadius: '4px', background: '#f3f4f6', fontSize: '0.7rem', fontWeight: 600 }}>
                        {isEn ? 'Waitlist Position: 1' : 'Posición: 1'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div>{isEn ? 'Grading Basis:' : 'Evaluación:'} <strong style={{ color: '#111827' }}>{isEn ? 'Letter Grades' : 'Letra'}</strong></div>
                    <div style={{ marginTop: '4px' }}>{isEn ? 'Credits:' : 'Créditos:'} <strong style={{ color: '#111827' }}>4.0</strong></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Enrollments Card Section (Images 1, 7, 8, 9) */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem'
            }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 1rem 0' }}>
                {isEn ? 'Enrollments' : 'Inscripciones Activas'}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                {enrolledList.map(item => (
                  <div
                    key={item.id}
                    style={{
                      borderRadius: '10px',
                      border: '1px solid #e5e7eb',
                      padding: '1.35rem 1.5rem',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.98rem', fontWeight: 700, color: '#111827' }}>
                          {td(item.title)}
                        </span>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#f3f4f6', fontSize: '0.72rem', fontWeight: 600, color: '#374151' }}>
                          {item.code}
                        </span>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#fdf2f4', fontSize: '0.72rem', fontWeight: 600, color: '#A41034' }}>
                          {isEn ? item.component : 'Teórica'}
                        </span>
                      </div>

                      {/* Three-dots action button (Image 7: Swap / Edit / Drop) */}
                      <button
                        type="button"
                        onClick={() => setOpenEnrollmentMenu(openEnrollmentMenu === item.id ? null : item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          fontSize: '1.15rem',
                          color: '#6b7280',
                          cursor: 'pointer',
                          padding: '4px 8px'
                        }}
                      >
                        ⋮
                      </button>

                      {openEnrollmentMenu === item.id && (
                        <div style={{
                          position: 'absolute',
                          right: '24px',
                          top: '44px',
                          background: '#ffffff',
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                          padding: '0.5rem',
                          zIndex: 30,
                          minWidth: '165px'
                        }}>
                          <button
                            type="button"
                            onClick={() => {
                              setSwapModalCourse(item);
                              setOpenEnrollmentMenu(null);
                            }}
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              padding: '7px 10px',
                              fontSize: '0.8125rem',
                              color: '#111827',
                              textAlign: 'left',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              borderRadius: '4px'
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="17 1 21 5 17 9" />
                              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                              <polyline points="7 23 3 19 7 15" />
                              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                            </svg>
                            <span>{isEn ? 'Swap' : 'Cambiar'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setOpenEnrollmentMenu(null)}
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              padding: '7px 10px',
                              fontSize: '0.8125rem',
                              color: '#111827',
                              textAlign: 'left',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              borderRadius: '4px'
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            <span>{isEn ? 'Edit' : 'Editar'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDropModalCourse(item);
                              setOpenEnrollmentMenu(null);
                            }}
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              padding: '7px 10px',
                              fontSize: '0.8125rem',
                              color: '#A41034',
                              textAlign: 'left',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              borderRadius: '4px'
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                            <span>{isEn ? 'Drop' : 'Retirar'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: '0.8125rem', color: '#4b5563', marginBottom: '0.875rem' }}>
                      <span style={{ textDecoration: 'underline' }}>{item.instructor}</span> · {item.school} · {item.facility}
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1.3fr 1.3fr 1.1fr 1fr',
                      gap: '1rem',
                      fontSize: '0.8125rem',
                      color: '#4b5563',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div>{isEn ? item.session : 'Periodo Completo'}</div>
                        <div style={{ marginTop: '4px' }}>{item.dates}</div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                          {allDaysList.map(d => {
                            const sel = item.days.includes(d);
                            return (
                              <span
                                key={d}
                                style={{
                                  width: '22px',
                                  height: '22px',
                                  borderRadius: '50%',
                                  border: sel ? '1.5px solid #111827' : '1px solid #e5e7eb',
                                  color: sel ? '#111827' : '#9ca3af',
                                  fontWeight: sel ? 700 : 400,
                                  fontSize: '0.65rem',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                {d}
                              </span>
                            );
                          })}
                        </div>
                        <div>{item.time}</div>
                      </div>

                      <div>
                        <div>{isEn ? 'Enrolled:' : 'Inscritos:'} <strong style={{ color: '#111827' }}>{item.enrolledCount}</strong></div>
                      </div>

                      <div>
                        <div>{isEn ? 'Grading Basis:' : 'Evaluación:'} <strong style={{ color: '#111827' }}>{isEn ? item.gradingBasis : 'Letra'}</strong></div>
                        <div style={{ marginTop: '4px' }}>{isEn ? 'Credits:' : 'Créditos:'} <strong style={{ color: '#111827' }}>{item.credits}</strong></div>
                      </div>
                    </div>

                    {item.discussion && (
                      <div style={{
                        marginTop: '1rem',
                        padding: '0.875rem 1.15rem',
                        borderRadius: '8px',
                        border: '1px solid #f3f4f6',
                        background: '#fafafa',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        fontSize: '0.8125rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: '#111827' }}>{isEn ? 'Discussion' : 'Laboratorio'}</strong>
                          <span style={{ padding: '1px 6px', borderRadius: '4px', background: '#e5e7eb', fontSize: '0.7rem', fontWeight: 600 }}>
                            {item.discussion.code}
                          </span>
                        </div>
                        <div style={{ color: '#4b5563' }}>{item.discussion.time} · {item.discussion.facility}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 1.3 STUDENT: Academic Progress / Academic Advising Report (Images 3 & 10) */}
        {activeSection === 'student-progress' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student' : 'Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Academic Progress' : 'Progreso Académico'}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '1.75rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{isEn ? 'Academic Advising Report' : 'Reporte de Asesoría Académica'}</span>
                  <span style={{ fontSize: '0.95rem', color: '#9ca3af', fontWeight: 400 }}>ⓘ</span>
                </h1>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                  {isEn ? 'Last generated on Nov 22 at 02:38 PM' : 'Última generación: 22 de nov a las 02:38 PM'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0.55rem 1rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#111827',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>{isEn ? 'Download Report' : 'Descargar Reporte'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWhatIfOpen(true)}
                  className="btn-crimson"
                  style={{
                    background: '#A41034',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.55rem 1.15rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>{isEn ? 'Run What-If Report' : 'Simular Progreso'}</span>
                  <span>›</span>
                </button>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 270px',
              gap: '1.5rem',
              marginBottom: '2.5rem',
              alignItems: 'stretch'
            }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                padding: '1.75rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                  <HarvardShield size={22} />
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
                    {isEn ? 'Harvard College' : 'Universidad de Harvard'}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '165px 1fr 1fr 1fr',
                  gap: '1.5rem',
                  alignItems: 'start'
                }}>
                  <div style={{
                    background: '#f4f4f5',
                    borderRadius: '10px',
                    padding: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '2px' }}>
                        {isEn ? 'Program:' : 'Programa:'}
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
                        {isEn ? 'Bachelor of Science' : 'Grado en Ingeniería'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '2px' }}>
                        {isEn ? 'Admitted Term:' : 'Periodo de Admisión:'}
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827' }}>
                        {isEn ? 'Fall' : 'Otoño'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '2px' }}>
                        {isEn ? 'Expected Graduation:' : 'Graduación Esperada:'}
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827' }}>
                        {isEn ? 'Spring' : 'Primavera'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                      {isEn ? 'Concentration(s):' : 'Concentración:'}
                    </div>
                    <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                      {td(user?.carrera || 'Ingeniería de Software')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                        {isEn ? 'Secondary Fields:' : 'Campo Secundario:'}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                        {isEn ? 'None' : 'Ninguno'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                        {isEn ? 'Language Citations:' : 'Mención de Idioma:'}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                        {isEn ? 'None' : 'Ninguna'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                        {isEn ? 'Certificates:' : 'Certificados:'}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                        {isEn ? 'None' : 'Ninguno'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                        {isEn ? 'Year in School:' : 'Año Académico:'}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                        {academicLevelLabel}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '4px' }}>
                        {isEn ? 'Campus:' : 'Recinto:'}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                        {td(user?.recintoNombre || 'Sede Central (Santo Domingo)')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0, lineHeight: 1.3 }}>
                    {isEn ? 'Degree Progress' : 'Progreso de Grado'}
                  </h3>
                  <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>ⓘ</span>
                </div>

                {(() => {
                  const circ = 2 * Math.PI * 58; // ~364.42
                  const safeTotal = Math.max(1, totalRequiredCredits);
                  const takenArc = Math.min(circ, (Math.max(0, takenCredits) / safeTotal) * circ);
                  const inProgArc = Math.min(
                    Math.max(0, circ - takenArc),
                    (Math.max(0, inProgressCredits) / safeTotal) * circ
                  );
                  const pctDisplay =
                    typeof user?.porcentajeProgreso === 'number' && user.syncedFromProbus && user.porcentajeProgreso > 0
                      ? user.porcentajeProgreso
                      : Math.min(100, Math.round((totalProgressCredits / safeTotal) * 100));
                  return (
                    <div style={{ position: 'relative', width: '156px', height: '156px', margin: '1rem auto' }}>
                      <svg width="156" height="156" viewBox="0 0 148 148">
                        <circle cx="74" cy="74" r="58" fill="none" stroke="#e5e7eb" strokeWidth="14" />
                        {takenArc > 0 && (
                          <circle
                            cx="74"
                            cy="74"
                            r="58"
                            fill="none"
                            stroke="#15803d"
                            strokeWidth="14"
                            strokeDasharray={`${takenArc.toFixed(2)} ${circ.toFixed(2)}`}
                            strokeDashoffset="0"
                            transform="rotate(-90 74 74)"
                          />
                        )}
                        {inProgArc > 0 && (
                          <circle
                            cx="74"
                            cy="74"
                            r="58"
                            fill="none"
                            stroke="#1d4ed8"
                            strokeWidth="14"
                            strokeDasharray={`${inProgArc.toFixed(2)} ${circ.toFixed(2)}`}
                            strokeDashoffset={(-takenArc).toFixed(2)}
                            transform="rotate(-90 74 74)"
                          />
                        )}
                      </svg>
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        padding: '0 14px'
                      }}>
                        <div style={{ fontSize: totalRequiredCredits >= 100 ? '1.08rem' : '1.25rem', fontWeight: 700, color: '#111827', lineHeight: 1.15 }}>
                          {totalProgressCredits}<span style={{ color: '#6b7280', fontWeight: 400 }}>/{totalRequiredCredits}</span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '2px' }}>
                          {isEn ? `Credits (${pctDisplay}%)` : `Créditos (${pctDisplay}%)`}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.8125rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#374151' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#15803d' }} />
                      {isEn ? 'Taken' : 'Aprobados'}
                    </span>
                    <strong style={{ color: '#111827' }}>{takenCredits}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#374151' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1d4ed8' }} />
                      {isEn ? 'In Progress' : 'En Curso'}
                    </span>
                    <strong style={{ color: '#111827' }}>{inProgressCredits}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#374151' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d1d5db' }} />
                      {isEn ? 'Needed' : 'Pendientes'}
                    </span>
                    <strong style={{ color: '#111827' }}>{neededCredits}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Synchronized Degree Requirements Breakdown */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem'
            }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#111827', margin: '0 0 1rem 0' }}>
                {isEn
                  ? `Concentration & Degree Requirements — ${td(user?.carrera || 'Ingeniería de Software')}`
                  : `Requisitos de Grado y Concentración — ${td(user?.carrera || 'Ingeniería de Software')}`}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {(() => {
                  const coreReq = Math.round(totalRequiredCredits * 0.5);
                  const genedReq = Math.round(totalRequiredCredits * 0.2);
                  const elecReq = Math.max(1, totalRequiredCredits - coreReq - genedReq);
                  const coreDone = Math.min(coreReq, Math.round(takenCredits * 0.6) + inProgressCredits);
                  const genedDone = isNewRegisteredUser ? 0 : Math.min(genedReq, Math.round(takenCredits * 0.25));
                  const elecDone = Math.min(elecReq, Math.max(0, totalProgressCredits - coreDone - genedDone));
                  return [
                  {
                    key: 'core',
                    title: isEn ? 'Concentration Core Requirements' : 'Requisitos Troncales de la Concentración',
                    completed: coreDone,
                    required: coreReq,
                    courses: [
                      ...enrolledList.map(c => ({
                        code: c.code,
                        title: td(c.title),
                        credits: c.credits,
                        status: isEn ? 'In Progress' : 'En Curso'
                      })),
                      ...(user?.syncedFromProbus ? [] : completedCoursesForUser.slice(0, 2).map(c => ({
                        code: c.code,
                        title: td(c.title),
                        credits: c.credits,
                        status: `${isEn ? 'Completed' : 'Aprobada'} (${c.grade})`
                      })))
                    ]
                  },
                  {
                    key: 'gened',
                    title: isEn ? 'General Education & Ethics Requirements' : 'Educación General y Ética Profesional',
                    completed: genedDone,
                    required: genedReq,
                    courses: user?.syncedFromProbus ? [] : completedCoursesForUser.slice(2).map(c => ({
                      code: c.code,
                      title: td(c.title),
                      credits: c.credits,
                      status: `${isEn ? 'Completed' : 'Aprobada'} (${c.grade})`
                    }))
                  },
                  {
                    key: 'electives',
                    title: isEn ? 'Divisional Distribution & Electives' : 'Distribución Divisional y Electivas',
                    completed: elecDone,
                    required: elecReq,
                    courses: enrolledList.map(c => ({
                      code: c.code,
                      title: td(c.title),
                      credits: c.credits,
                      status: isEn ? 'In Progress' : 'En Curso'
                    }))
                  }
                ];
                })().map(req => {
                  const isOpen = expandedProgressReq === req.key;
                  const pct = Math.min(100, Math.round((req.completed / req.required) * 100));
                  return (
                    <div
                      key={req.key}
                      style={{
                        borderRadius: '10px',
                        border: '1px solid #e5e7eb',
                        padding: '1.15rem 1.35rem'
                      }}
                    >
                      <div
                        onClick={() => setExpandedProgressReq(isOpen ? null : req.key)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>
                            {req.title}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '2px' }}>
                            {req.completed} / {req.required} {isEn ? 'Credits' : 'Créditos'} ({pct}%)
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '110px', height: '7px', borderRadius: '9999px', background: '#e5e7eb', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#A41034' }} />
                          </div>
                          <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{isOpen ? '⌃' : '⌄'}</span>
                        </div>
                      </div>

                      {isOpen && (
                        <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {req.courses.length === 0 ? (
                            <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                              {isEn ? 'No courses enrolled in this category yet.' : 'Aún no hay asignaturas registradas en esta categoría.'}
                            </div>
                          ) : (
                            req.courses.map((c, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', padding: '6px 8px', borderRadius: '6px', background: '#f9fafb' }}>
                                <span>
                                  <strong style={{ color: '#A41034' }}>{c.code}</strong> · {c.title}
                                </span>
                                <span style={{ fontWeight: 600, color: '#374151' }}>
                                  {c.credits} cr · {c.status}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 1.4 STUDENT: Course & Grade History (In-Progress Clickable Breakdown + Completed History) */}
        {activeSection === 'student-grades' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student' : 'Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Course & Grade History' : 'Historial de Cursos y Notas'}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.75rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Course & Grade History' : 'Historial de Cursos y Calificaciones'}
              </h1>

              <button
                type="button"
                onClick={() => setTranscriptModalOpen(true)}
                style={{
                  background: '#ffffff',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  padding: '0.55rem 1.1rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#111827',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {renderSidebarIcon('doc')}
                <span>{isEn ? 'Unofficial Transcripts' : 'Récord de Notas No Oficial'}</span>
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              <div style={{
                background: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '1.5rem 1.75rem'
              }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>
                  {isEn ? 'Current Level' : 'Nivel Académico Actual'}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                  {academicLevelLabel}
                </div>
              </div>

              <div style={{
                background: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '1.5rem 1.75rem'
              }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>
                  {isEn ? 'Expected Graduation Term' : 'Periodo de Graduación Esperado'}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                  {isEn ? 'Spring 2028' : 'Primavera 2028'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem' }}>
              {[
                { key: 'this-year', label: isEn ? 'This Year (In Progress & Completed)' : 'Este Año (En Curso y Cursadas)' },
                { key: 'last-year', label: isEn ? 'Prior Terms (Completed)' : 'Periodos Anteriores (Cursadas)' }
              ].map(t => {
                const active = gradeYearTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setGradeYearTab(t.key)}
                    style={{
                      background: active ? '#ffffff' : 'transparent',
                      border: active ? '1px solid #e5e7eb' : 'none',
                      borderBottom: active ? '3px solid #A41034' : 'none',
                      borderRadius: '6px',
                      padding: '0.55rem 1.15rem',
                      fontSize: '0.84rem',
                      fontWeight: active ? 700 : 500,
                      color: active ? '#A41034' : '#374151',
                      cursor: 'pointer'
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {gradeYearTab === 'this-year'
                    ? (isEn ? 'Term 2026-C3 / Spring' : 'Periodo 2026-C3 / Primavera')
                    : (isEn ? 'Fall — Completed Coursework' : 'Otoño — Materias Cursadas')}
                </h2>
                <span style={{ fontSize: '0.84rem', color: '#4b5563', fontWeight: 500 }}>
                  {isEn ? `Level: ${academicLevelLabel}` : `Nivel: ${academicLevelLabel}`}
                </span>
              </div>

              <div style={{
                background: '#f4f4f5',
                borderRadius: '8px',
                padding: '1rem 1.5rem',
                marginBottom: '1.5rem',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.6rem',
                fontSize: '0.8125rem',
                color: '#4b5563'
              }}>
                <div>
                  {isEn ? 'Credits In Progress:' : 'Créditos En Curso:'} <strong style={{ color: '#111827' }}>{inProgressCredits}</strong>{' '}
                  · {isEn ? 'Completed:' : 'Aprobados:'} <strong style={{ color: '#111827' }}>{takenCredits}</strong>
                </div>
                <div>
                  {isEn ? 'Program:' : 'Programa:'} <strong style={{ color: '#111827' }}>{td(user?.carrera || 'Ingeniería de Software')}</strong>
                </div>
                <div>
                  {isEn ? 'Cumulative GPA:' : 'Índice Acumulado (GPA):'} <strong style={{ color: '#111827' }}>{computedGpa}</strong>
                </div>
                <div>
                  {isEn ? 'Campus:' : 'Recinto:'} <strong style={{ color: '#111827' }}>{td(user?.recintoNombre || 'Sede Central (Santo Domingo)')}</strong>
                </div>
              </div>

              {/* SECTION A: CURRENTLY ENROLLED / IN-PROGRESS COURSES (CLICK TO VIEW PARTIAL GRADES) */}
              {gradeYearTab === 'this-year' && (
                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827' }}>
                      {isEn
                        ? 'Currently Enrolled Courses — Click any course to view current partial grades'
                        : 'Materias en Curso Actuales — Haz clic en cualquier asignatura para ver tus calificaciones parciales'}
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '2.2fr 0.8fr 1.2fr 0.7fr 1.1fr 0.8fr',
                    padding: '0 1.25rem 0.65rem',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: '#6b7280'
                  }}>
                    <span>{isEn ? 'Course' : 'Asignatura'}</span>
                    <span>{isEn ? 'Session' : 'Sesión'}</span>
                    <span>{isEn ? 'Instructor' : 'Profesor'}</span>
                    <span>{isEn ? 'Credits' : 'Créditos'}</span>
                    <span>{isEn ? 'Grading Basis' : 'Evaluación'}</span>
                    <span style={{ textAlign: 'right' }}>{isEn ? 'Current Grade' : 'Nota Actual'}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {enrolledList.map((course) => {
                      const isExpanded = expandedHistoryCode === course.code;
                      const g = getLiveGradeForCourse(course.code);
                      const totalScore = g.isProbusScale
                        ? Number((g.p1 + g.p2 + (g.pa || 0) + (g.as || 0)).toFixed(1))
                        : Number((g.p1 + g.p2 + g.final).toFixed(1));
                      const letter = g.isProbusScale
                        ? (g.literal || 'SEL')
                        : calculateLetterGrade(totalScore);

                      return (
                        <div
                          key={course.id || course.code}
                          style={{
                            borderRadius: '10px',
                            border: isExpanded ? '1.5px solid #111827' : '1px solid #e5e7eb',
                            background: '#ffffff',
                            overflow: 'hidden',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <div
                            onClick={() => setExpandedHistoryCode(isExpanded ? null : course.code)}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '2.2fr 0.8fr 1.2fr 0.7fr 1.1fr 0.8fr',
                              alignItems: 'center',
                              padding: '1.15rem 1.25rem',
                              cursor: 'pointer'
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>{td(course.title)}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  background: '#f3f4f6',
                                  color: '#374151',
                                  fontSize: '0.72rem',
                                  fontWeight: 600
                                }}>
                                  {course.code}
                                </span>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  background: '#fdf2f4',
                                  color: '#A41034',
                                  fontSize: '0.7rem',
                                  fontWeight: 600
                                }}>
                                  {isEn ? 'In Progress · Click for Breakdown' : 'En Curso · Clic para ver desglose'}
                                </span>
                              </div>
                            </div>
                            <span style={{ fontSize: '0.84rem', color: '#374151' }}>
                              {isEn ? course.session || 'Full Term' : (course.session || 'Periodo Completo')}
                            </span>
                            <span style={{ fontSize: '0.84rem', color: '#374151' }}>{course.instructor}</span>
                            <span style={{ fontSize: '0.84rem', color: '#374151' }}>{course.credits}</span>
                            <span style={{ fontSize: '0.84rem', color: '#374151' }}>
                              {g.isProbusScale ? 'P1(20) · P2(20) · PA(30) · AS(30)' : (isEn ? 'Letter Graded' : 'Calificación por Letra')}
                            </span>
                            <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#A41034' }}>
                                {g.isProbusScale ? `${totalScore} pts (${letter})` : `${letter} (${totalScore}%)`}
                              </span>
                              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>{isExpanded ? '⌃' : '⌄'}</span>
                            </div>
                          </div>

                          {/* Expandable Live Partial Grade Breakdown */}
                          {isExpanded && (
                            <div style={{
                              padding: '1.15rem 1.25rem 1.25rem',
                              borderTop: '1px solid #e5e7eb',
                              background: '#f9fafb',
                              animation: 'menuFadeIn 0.2s ease'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '8px' }}>
                                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#111827' }}>
                                  {isEn
                                    ? `Current Assessment Breakdown — ${course.code} (${course.instructor})`
                                    : `Desglose de Notas Período Activo (2026-3) — ${course.code} (${course.instructor})`}
                                </div>
                                <span style={{ fontSize: '0.76rem', color: '#6b7280' }}>
                                  {course.facility} · {course.time}
                                </span>
                              </div>

                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(5, 1fr)',
                                gap: '0.85rem'
                              }}>
                                <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                  <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '4px' }}>
                                    {g.isProbusScale ? 'P1 (20 pts)' : (isEn ? 'Partial 1 (30%)' : 'Parcial 1 (30%)')}
                                  </div>
                                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                                    {g.p1} <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#6b7280' }}>/ {g.isProbusScale ? 20 : 30}</span>
                                  </div>
                                </div>

                                <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                  <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '4px' }}>
                                    {g.isProbusScale ? 'P2 (20 pts)' : (isEn ? 'Partial 2 (30%)' : 'Parcial 2 (30%)')}
                                  </div>
                                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                                    {g.p2} <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#6b7280' }}>/ {g.isProbusScale ? 20 : 30}</span>
                                  </div>
                                </div>

                                <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                  <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '4px' }}>
                                    {g.isProbusScale ? 'PA · Prácticas (30 pts)' : (isEn ? 'Labs & Final (40%)' : 'Prácticas y Final (40%)')}
                                  </div>
                                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                                    {g.isProbusScale ? (g.pa || 0) : g.final} <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#6b7280' }}>/ {g.isProbusScale ? 30 : 40}</span>
                                  </div>
                                </div>

                                <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                  <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '4px' }}>
                                    {g.isProbusScale ? 'AS / Final (30 pts)' : (isEn ? 'Attendance Rate' : 'Asistencia')}
                                  </div>
                                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                                    {g.isProbusScale ? (
                                      <>{g.as || 0} <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#6b7280' }}>/ 30</span></>
                                    ) : (
                                      `${g.attendance}%`
                                    )}
                                  </div>
                                </div>

                                <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                  <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '4px' }}>
                                    {isEn ? 'Accumulated / Status' : 'Acumulado / LIT'}
                                  </div>
                                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#A41034' }}>
                                    {totalScore} / 100 ({letter})
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION B: COMPLETED COURSES (MATERIAS CURSADAS — CLASSIC ROW DISPLAY WITH INSTRUCTOR & FINAL GRADE) */}
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', marginBottom: '0.75rem' }}>
                  {isEn ? 'Completed Courses History' : 'Historial de Materias Cursadas'}
                </div>

                {completedCoursesForUser.length === 0 ? (
                  <div style={{
                    padding: '1.5rem',
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb',
                    background: '#f9fafb',
                    fontSize: '0.84rem',
                    color: '#6b7280'
                  }}>
                    {isEn
                      ? 'No prior completed courses recorded for this newly registered student profile.'
                      : 'No hay materias cursadas en periodos anteriores para este perfil recién registrado.'}
                  </div>
                ) : (
                  <>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '2.2fr 0.8fr 1.2fr 0.7fr 1.1fr 0.6fr',
                      padding: '0 1.25rem 0.65rem',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#6b7280'
                    }}>
                      <span>{isEn ? 'Course' : 'Asignatura'}</span>
                      <span>{isEn ? 'Session' : 'Sesión'}</span>
                      <span>{isEn ? 'Instructor' : 'Profesor'}</span>
                      <span>{isEn ? 'Credits' : 'Créditos'}</span>
                      <span>{isEn ? 'Grading Basis' : 'Evaluación'}</span>
                      <span style={{ textAlign: 'right' }}>{isEn ? 'Grade' : 'Calificación'}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {completedCoursesForUser.map((row, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '2.2fr 0.8fr 1.2fr 0.7fr 1.1fr 0.6fr',
                            alignItems: 'center',
                            padding: '1.15rem 1.25rem',
                            borderRadius: '10px',
                            border: '1px solid #e5e7eb',
                            background: '#ffffff'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                              {td(row.title)}
                            </div>
                            <span style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#f3f4f6',
                              color: '#374151',
                              fontSize: '0.72rem',
                              fontWeight: 600
                            }}>
                              {row.code}
                            </span>
                          </div>
                          <span style={{ fontSize: '0.84rem', color: '#374151' }}>{row.session}</span>
                          <span style={{ fontSize: '0.84rem', color: '#374151' }}>{row.instructor}</span>
                          <span style={{ fontSize: '0.84rem', color: '#374151' }}>{row.credits}</span>
                          <span style={{ fontSize: '0.84rem', color: '#374151' }}>{row.basis}</span>
                          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827', textAlign: 'right' }}>
                            {row.grade}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 1.5 STUDENT: Student Account (Image 4 — NO lock icon on Secure Payment!) */}
        {activeSection === 'student-account' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student' : 'Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Student Account' : 'Cuenta Estudiantil'}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 0.25rem 0' }}>
                  {isEn ? 'Student Account' : 'Cuenta Estudiantil'}
                </h1>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                  {isEn ? 'Data last updated: Nov 22, 2026' : 'Datos actualizados: 22 de nov, 2026'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setActiveSection('student-advising')}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Get Help Online' : 'Ayuda en Línea'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0.5rem 1rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#111827',
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Payment History' : 'Historial de Pagos'}
                </button>
              </div>
            </div>

            {/* Balance Summary Card */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem',
              marginBottom: '2rem',
              display: 'grid',
              gridTemplateColumns: '1.35fr 1fr 1fr 1fr',
              gap: '2rem',
              alignItems: 'center'
            }}>
              <div style={{
                background: '#f4f4f5',
                borderRadius: '10px',
                padding: '1.35rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#111827', marginBottom: '0.35rem' }}>
                    {isEn ? 'Amount Due (Pending)' : 'Monto Pendiente'}
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827', marginBottom: '0.35rem' }}>
                    {accountPaid ? formatMoney(0) : formatMoney(pendingBalanceNum)}
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#A41034', cursor: 'pointer' }}>
                    {isEn ? 'View Details ›' : 'Ver Detalles ›'}
                  </span>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    disabled={accountPaid}
                    onClick={() => setPaymentModalOpen(true)}
                    className="btn-crimson"
                    style={{
                      background: accountPaid ? '#10b981' : '#A41034',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.6rem 1.25rem',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      cursor: accountPaid ? 'default' : 'pointer',
                      marginBottom: '6px'
                    }}
                  >
                    {accountPaid
                      ? (isEn ? 'Paid' : 'Pagado')
                      : (isEn ? 'Pay Now' : 'Pagar Ahora')}
                  </button>
                  {/* Clean text without lock icon as requested */}
                  <div style={{ fontSize: '0.72rem', color: '#6b7280', fontWeight: 500 }}>
                    {isEn ? 'Secure Payment' : 'Pago Seguro'}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
                  {isProbusFinance ? (isEn ? 'Pending Balance' : 'Balance Pendiente') : (isEn ? 'Current Balance' : 'Balance Actual')}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111827' }}>
                  {isProbusFinance ? formatMoney(pendingBalanceNum) : '$2,564.00'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
                  {isProbusFinance ? (isEn ? 'Overdue Balance' : 'Balance Vencido') : (isEn ? 'Anticipated Aid' : 'Beca / Ayuda Aplicada')}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: isProbusFinance && overdueBalanceNum > 0 ? '#b91c1c' : '#111827' }}>
                  {isProbusFinance ? formatMoney(overdueBalanceNum) : '$2,500.00'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
                  {isProbusFinance ? (isEn ? 'Overdue Ratio' : 'Ratio Deuda Vencida') : (isEn ? 'Balance After Aid' : 'Balance Neto')}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#111827' }}>
                  {isProbusFinance ? `${accountPaid ? 0 : overdueRatioPct}%` : (accountPaid ? '$0.00' : '$64.00')}
                </div>
              </div>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.75rem', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
              <span style={{ color: '#6b7280' }}>{isEn ? 'Filters:' : 'Filtros:'}</span>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '14px',
                padding: '6px 14px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                background: '#ffffff'
              }}>
                {[
                  { k: 'all', l: isEn ? 'All Terms' : 'Todos' },
                  { k: 'single', l: isEn ? 'Single Term' : 'Periodo Único' },
                  { k: 'range', l: isEn ? 'Term Range' : 'Rango' }
                ].map(f => (
                  <label
                    key={f.k}
                    onClick={() => setAccountTermFilter(f.k)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}
                  >
                    <span style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      border: accountTermFilter === f.k ? '4px solid #A41034' : '1px solid #9ca3af',
                      display: 'inline-block'
                    }} />
                    <span>{f.l}</span>
                  </label>
                ))}
              </div>
              <select style={{ height: '34px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.8125rem' }}>
                <option>{isEn ? '2026 Spring' : '2026 Primavera'}</option>
                <option>{isEn ? '2026 Fall' : '2026 Otoño'}</option>
              </select>
            </div>

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {isEn ? 'Account Activity — Charges & Credits' : 'Actividad de Cuenta — Cargos y Créditos'}
                </h2>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#6b7280', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem 1.5rem' }}>{isEn ? 'Posted' : 'Fecha'}</th>
                    <th style={{ padding: '0.75rem 1rem' }}>{isEn ? 'Term' : 'Periodo'}</th>
                    <th style={{ padding: '0.75rem 1rem' }}>{isEn ? 'Description' : 'Descripción'}</th>
                    <th style={{ padding: '0.75rem 1rem' }}>{isEn ? 'Due' : 'Vencimiento'}</th>
                    <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right' }}>{isEn ? 'Amount' : 'Monto'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '1rem 1.5rem' }}>11/04/2025</td>
                    <td style={{ padding: '1rem' }}>2026 Spring</td>
                    <td style={{ padding: '1rem', fontWeight: 500, color: '#111827' }}>
                      {isEn ? 'Health Insurance Waiver' : 'Exención de Seguro Médico'}
                    </td>
                    <td style={{ padding: '1rem' }}>-</td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#065f46', fontWeight: 600 }}>-$2,500.00</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '1rem 1.5rem' }}>11/04/2025</td>
                    <td style={{ padding: '1rem' }}>2026 Spring</td>
                    <td style={{ padding: '1rem', fontWeight: 500, color: '#111827' }}>
                      {isEn ? 'Tuition & Academic Fees' : 'Matrícula y Cargos Académicos'}
                    </td>
                    <td style={{ padding: '1rem' }}>12/11/2025</td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right', fontWeight: 600 }}>$2,564.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 1.6 STUDENT: Financial Aid (Exact Replica of Image 5) */}
        {activeSection === 'student-finaid' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student Home' : 'Inicio Estudiante'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Financial Aid' : 'Asistencia Financiera'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 0.25rem 0' }}>
                  {isEn ? 'Financial Aid' : 'Asistencia Financiera'}
                </h1>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                  {isEn ? 'Data Last Updated: Nov 22' : 'Datos actualizados: 22 de nov'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setFinAidModalType('work-study')}
                  style={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '6px', padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 600, color: '#111827', cursor: 'pointer' }}
                >
                  {isEn ? 'Work Study Eligibility' : 'Elegibilidad de Estudio y Trabajo'}
                </button>
                <button
                  type="button"
                  onClick={() => setFinAidModalType('decision')}
                  style={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '6px', padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 600, color: '#111827', cursor: 'pointer' }}
                >
                  {isEn ? 'Aid Decision Details' : 'Detalles de Resolución de Beca'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.25rem', borderBottom: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
              {[
                { k: 'current', l: isEn ? 'Current Year' : 'Año Actual' },
                { k: 'prev', l: isEn ? 'Previous Year' : 'Año Anterior' }
              ].map(t => (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setFinAidYearTab(t.k)}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: finAidYearTab === t.k ? '2.5px solid #A41034' : '2.5px solid transparent',
                    padding: '0.5rem 0.25rem',
                    fontSize: '0.84rem',
                    fontWeight: finAidYearTab === t.k ? 700 : 500,
                    color: finAidYearTab === t.k ? '#A41034' : '#4b5563',
                    cursor: 'pointer'
                  }}
                >
                  {t.l}
                </button>
              ))}
            </div>

            {/* 3 Cards: Officer, Budgeted Costs, Scholarships */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e5e7eb', padding: '1.35rem' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#111827', marginBottom: '0.75rem' }}>
                  {isEn ? 'My Financial Aid Officer' : 'Oficial de Asistencia Financiera'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#A41034', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8125rem' }}>
                    JH
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>Jaden Harvard</div>
                    <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>harvardj@my.harvard.edu</div>
                  </div>
                </div>
              </div>

              <div style={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e5e7eb', padding: '1.35rem' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#111827', marginBottom: '0.75rem' }}>
                  {isEn ? 'Budgeted Costs' : 'Costos Presupuestados'}
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827' }}>$95,534</div>
              </div>

              <div style={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e5e7eb', padding: '1.35rem' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#111827', marginBottom: '0.75rem' }}>
                  {isEn ? 'Scholarships & Grants' : 'Becas y Subvenciones'}
                </div>
                <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827' }}>$92,034</div>
              </div>
            </div>

            {/* Budgeted Costs Table Card */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '1.5rem' }}>
              <div
                onClick={() => setBudgetExpanded(!budgetExpanded)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: budgetExpanded ? '1.25rem' : 0 }}
              >
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {isEn ? 'Budgeted Costs – $95,534' : 'Costos Presupuestados – $95,534'}
                </h2>
                <span>{budgetExpanded ? '⌃' : '⌄'}</span>
              </div>

              {budgetExpanded && (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e5e7eb', color: '#6b7280', textAlign: 'left' }}>
                      <th style={{ padding: '0.65rem 0' }}>{isEn ? 'Budgeted Costs' : 'Concepto'}</th>
                      <th style={{ padding: '0.65rem' }}>{isEn ? 'Billing Type' : 'Facturación'}</th>
                      <th style={{ padding: '0.65rem', textAlign: 'right' }}>{isEn ? 'Fall Cost' : 'Otoño'}</th>
                      <th style={{ padding: '0.65rem', textAlign: 'right' }}>{isEn ? 'Spring Cost' : 'Primavera'}</th>
                      <th style={{ padding: '0.65rem 0', textAlign: 'right' }}>{isEn ? 'Year Cost' : 'Total Anual'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: isEn ? 'Tuition and Fees' : 'Matrícula y Tasas', type: isEn ? 'Billed' : 'Facturado', f: '$32,398', s: '$32,398', y: '$64,796' },
                      { label: isEn ? 'Housing' : 'Alojamiento', type: isEn ? 'Billed' : 'Facturado', f: '$6,766', s: '$6,766', y: '$13,532' },
                      { label: isEn ? 'Food' : 'Alimentación', type: isEn ? 'Billed' : 'Facturado', f: '$4,299', s: '$4,299', y: '$8,598' },
                      { label: isEn ? 'Books and Supplies' : 'Libros y Materiales', type: isEn ? 'Unbilled' : 'Estimado', f: '$500', s: '$500', y: '$1,000' },
                      { label: isEn ? 'Health Insurance' : 'Seguro Médico', type: isEn ? 'Billed' : 'Facturado', f: '$2,154', s: '$2,154', y: '$4,308' }
                    ].map((r, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '0.75rem 0', fontWeight: 500, color: '#111827' }}>{r.label}</td>
                        <td style={{ padding: '0.75rem', color: '#4b5563' }}>{r.type}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>{r.f}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>{r.s}</td>
                        <td style={{ padding: '0.75rem 0', textAlign: 'right', fontWeight: 600 }}>{r.y}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 1.7 STUDENT: Forms & Documents (Exact Replica of Image 3) */}
        {activeSection === 'student-forms' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Student' : 'Estudiante'}</span>
              <span>›</span>
              <span>{isEn ? 'Forms & Documents' : 'Formularios y Documentos'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>{isEn ? 'Forms' : 'Formularios'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Forms' : 'Formularios Oficiales'}
              </h1>
              <button
                type="button"
                onClick={() => setShowFormsHistory(!showFormsHistory)}
                style={{
                  background: showFormsHistory ? '#f3f4f6' : '#ffffff',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  padding: '0.5rem 1rem',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: '#111827',
                  cursor: 'pointer'
                }}
              >
                {showFormsHistory
                  ? (isEn ? 'Hide History' : 'Ocultar Historial')
                  : (isEn ? `Show History (${submittedFormsHistory.length})` : `Ver Historial (${submittedFormsHistory.length})`)}
              </button>
            </div>

            {showFormsHistory && (
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem'
              }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827', marginBottom: '0.75rem' }}>
                  {isEn ? 'Submitted Forms & Petitions History' : 'Historial de Solicitudes y Formularios Enviados'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {submittedFormsHistory.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        fontSize: '0.8125rem'
                      }}
                    >
                      <div>
                        <strong style={{ color: '#111827' }}>{isEn ? item.titleEn : item.titleEs}</strong>
                        <span style={{ color: '#6b7280', marginLeft: '10px' }}>{item.date}</span>
                      </div>
                      <span style={{
                        padding: '2px 9px',
                        borderRadius: '9999px',
                        background: '#ecfdf5',
                        color: '#065f46',
                        fontSize: '0.72rem',
                        fontWeight: 700
                      }}>
                        {isEn ? item.statusEn : item.statusEs}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{
              maxWidth: '420px',
              background: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              height: '42px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '1.5rem'
            }}>
              <IconSearch size={16} color="#6b7280" />
              <input
                type="text"
                value={formsSearch}
                onChange={(e) => setFormsSearch(e.target.value)}
                placeholder={isEn ? 'Search forms...' : 'Buscar formularios...'}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                {
                  id: 'masters',
                  titleEn: 'Masters in Passing',
                  titleEs: 'Solicitud de Grado de Maestría en Tránsito',
                  descEn: 'Petition to confer the Master of Science degree in passing toward doctoral or advanced engineering requirements.',
                  descEs: 'Solicitud oficial de grado intermedio conforme a los créditos aprobados en tu programa.'
                },
                {
                  id: 'verification',
                  titleEn: 'Enrollment Verification Certificate',
                  titleEs: 'Certificación Oficial de Inscripción',
                  descEn: 'Official registrar certification of current term enrollment status and credit load.',
                  descEs: 'Certificación oficial de inscripción activa y carga académica del periodo actual.'
                },
                {
                  id: 'crossreg',
                  titleEn: 'Cross-Registration Petition',
                  titleEs: 'Petición de Registro Cruzado',
                  descEn: 'Petition to enroll in cross-listed courses across Harvard Schools or participating campuses.',
                  descEs: 'Petición para inscribir asignaturas entre facultades de Harvard o recintos participantes.'
                }
              ]
                .filter(f => (isEn ? f.titleEn : f.titleEs).toLowerCase().includes(formsSearch.toLowerCase()))
                .map((form) => (
                  <div
                    key={form.id}
                    onClick={() => {
                      setFormNotes('');
                      setActiveFormModal(form);
                    }}
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      padding: '1.35rem 1.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        background: '#f4f4f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#374151'
                      }}>
                        {renderSidebarIcon('doc')}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827' }}>
                          {isEn ? form.titleEn : form.titleEs}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '2px' }}>
                          {isEn ? form.descEn : form.descEs}
                        </div>
                      </div>
                    </div>
                    <IconChevronRight size={18} color="#6b7280" />
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 1.8 STUDENT: Contact Information (Image 9 — with Profile Photo editing & zero emojis!) */}
        {activeSection === 'student-contact' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{isEn ? 'Personal Information' : 'Información Personal'}</span>
              <span>›</span>
              <span style={{ color: '#111827', fontWeight: 500 }}>
                {isEn ? 'Contact Information' : 'Información de Contacto'}
              </span>
            </div>

            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 1.5rem 0' }}>
              {isEn ? 'Contact Information' : 'Información de Contacto'}
            </h1>

            {/* Profile Photo Card */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem',
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.nombres} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <HarvardShield size={28} />
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827' }}>
                    {isEn ? 'Official Harvard ID Photo' : 'Fotografía de Perfil Estudiantil'}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                    {isEn ? 'Saved automatically to your profile across all sessions.' : 'Se guarda automáticamente en tu perfil.'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="btn-crimson"
                  style={{
                    background: '#A41034',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.5rem 1.1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Upload New Photo' : 'Subir Nueva Foto'}
                </button>
                {user?.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateAvatar?.(null)}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      padding: '0.5rem 1rem',
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      color: '#374151',
                      cursor: 'pointer'
                    }}
                  >
                    {isEn ? 'Remove' : 'Quitar'}
                  </button>
                )}
              </div>
            </div>

            {/* Addresses Card */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {isEn ? 'Addresses' : 'Direcciones'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditContactModal({
                      mode: 'add-address',
                      typeEn: 'Secondary Address',
                      typeEs: 'Dirección Secundaria',
                      val: ''
                    })
                  }
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid #f8c0c8',
                    background: '#ffffff',
                    color: '#A41034',
                    fontSize: '1.1rem',
                    cursor: 'pointer'
                  }}
                >
                  +
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {contactAddresses.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: '#f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#4b5563'
                      }}>
                        {renderSidebarIcon('pin')}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>
                          {isEn ? item.typeEn : item.typeEs}
                          {item.preferred && (
                            <span style={{
                              marginLeft: '6px',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              background: '#fdf2f4',
                              color: '#A41034',
                              fontSize: '0.7rem',
                              fontWeight: 600
                            }}>
                              {isEn ? 'Preferred' : 'Preferida'}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>{item.val}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                      style={{ background: 'none', border: 'none', fontSize: '1.1rem', color: '#6b7280', cursor: 'pointer', padding: '4px 8px' }}
                    >
                      ⋮
                    </button>

                    {openMenuId === item.id && (
                      <div style={{
                        position: 'absolute',
                        right: '28px',
                        top: '28px',
                        background: '#ffffff',
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                        padding: '0.5rem',
                        zIndex: 20,
                        minWidth: '170px'
                      }}>
                        <div
                          onClick={() => {
                            setOpenMenuId(null);
                            setEditContactModal({
                              mode: 'edit-address',
                              id: item.id,
                              typeEn: item.typeEn,
                              typeEs: item.typeEs,
                              val: item.val
                            });
                          }}
                          style={{ padding: '6px 10px', fontSize: '0.8125rem', cursor: 'pointer', borderRadius: '4px', color: '#111827' }}
                        >
                          {isEn ? 'Edit' : 'Editar'}
                        </div>
                        <div
                          onClick={() => {
                            setContactAddresses(prev =>
                              prev.map(a => ({ ...a, preferred: a.id === item.id }))
                            );
                            setOpenMenuId(null);
                          }}
                          style={{ padding: '6px 10px', fontSize: '0.8125rem', cursor: 'pointer', borderRadius: '4px', color: '#111827' }}
                        >
                          {isEn ? 'Mark as Preferred' : 'Marcar como Preferida'}
                        </div>
                        <div
                          onClick={() => {
                            setContactAddresses(prev => prev.filter(a => a.id !== item.id));
                            setOpenMenuId(null);
                          }}
                          style={{ padding: '6px 10px', fontSize: '0.8125rem', cursor: 'pointer', borderRadius: '4px', color: '#A41034' }}
                        >
                          {isEn ? 'Remove' : 'Eliminar'}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Email Addresses & Phone Numbers Card (Clean SVG icons, NO emojis!) */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.5rem 1.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {isEn ? 'Email Addresses & Phone Numbers' : 'Correos Electrónicos y Teléfonos'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditContactModal({
                      mode: 'edit-phone',
                      val: contactPhone
                    })
                  }
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Edit Phone' : 'Editar Teléfono'}
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>Harvard</div>
                    <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>{user?.email || 'carlos.ramirez@my.harvard.edu'}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>
                      {isEn ? 'Mobile' : 'Celular'}{' '}
                      <span style={{
                        marginLeft: '6px',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        background: '#fdf2f4',
                        color: '#A41034',
                        fontSize: '0.7rem',
                        fontWeight: 600
                      }}>
                        {isEn ? 'Preferred' : 'Preferido'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>{contactPhone}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 1.9 SHARED: Advising & Crimson AI Assistant */}
        {activeSection === 'student-advising' && (
          <CrimsonAssistant apiBase={apiBase} user={user} enrolledCourses={enrolledList} />
        )}

        {/* 1.10 SHARED: Classrooms & Campus Geolocation */}
        {activeSection === 'student-geo' && (
          <CampusLocator
            apiBase={apiBase}
            userRecintoId={user?.recintoId || 1}
            enrolledCourses={enrolledList}
            initialClassroomCode={selectedGeoClassroom}
          />
        )}

        {/* ============================================================
            ROLE 2: PROFESSOR / MAESTRO VIEWS
           ============================================================ */}

        {activeSection === 'prof-sessions' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Teaching & Advising › My Class Sessions' : 'Docencia y Asesoría › Mis Sesiones de Clase'}
            </div>

            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 1.75rem 0' }}>
              {isEn ? 'Assigned Class Sessions — Term 2026-C3' : 'Listado de Sesiones de Clase — Periodo 2026-C3'}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                {
                  code: 'INF-510',
                  title: 'Ingeniería de Software II',
                  section: 'Sec 01',
                  schedule: isEn ? 'Mon / Wed · 9:00 AM - 10:30 AM' : 'Lun / Mié · 9:00 AM - 10:30 AM',
                  classroom: 'A-101 · Edificio A (Aulas Principales)',
                  campus: 'Sede Central (Santo Domingo)',
                  enrolled: 4
                },
                {
                  code: 'INF-520',
                  title: 'Arquitectura de Microservicios',
                  section: 'Sec 02',
                  schedule: isEn ? 'Tue / Thu · 2:00 PM - 3:30 PM' : 'Mar / Jue · 2:00 PM - 3:30 PM',
                  classroom: 'B-105 · Edificio B (Laboratorios & Cómputo)',
                  campus: 'Sede Central (Santo Domingo)',
                  enrolled: 4
                },
                {
                  code: 'CS-50',
                  title: 'Introduction to Computer Science',
                  section: 'Sec 01',
                  schedule: isEn ? 'Fri · 10:00 AM - 12:30 PM' : 'Vie · 10:00 AM - 12:30 PM',
                  classroom: 'A-202 · Edificio A (Aulas Principales)',
                  campus: 'Sede Central (Santo Domingo)',
                  enrolled: 4
                }
              ].map(sec => (
                <div
                  key={sec.code}
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    padding: '1.5rem 1.75rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1.25rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 700, color: '#A41034', fontSize: '0.95rem' }}>{sec.code}</span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: '#f3f4f6',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#374151'
                      }}>
                        {sec.section}
                      </span>
                      <span style={{ fontWeight: 700, color: '#111827', fontSize: '1.05rem' }}>
                        {td(sec.title)}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#4b5563' }}>
                      {sec.schedule} · <strong>{sec.classroom}</strong> · {td(sec.campus)}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: '4px' }}>
                      {isEn ? `Enrolled Students: ${sec.enrolled}` : `Estudiantes Inscritos: ${sec.enrolled}`}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseCode(sec.code);
                        setActiveSection('prof-attendance');
                      }}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        padding: '0.55rem 1rem',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: '#111827',
                        cursor: 'pointer'
                      }}
                    >
                      {isEn ? 'Take Attendance' : 'Pasar Asistencia'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseCode(sec.code);
                        setActiveSection('prof-grades');
                      }}
                      className="btn-crimson"
                      style={{
                        background: '#A41034',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '0.55rem 1.15rem',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: '#ffffff',
                        cursor: 'pointer'
                      }}
                    >
                      {isEn ? 'Manage Grades ›' : 'Calificar Estudiantes ›'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'prof-grades' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Teaching & Advising › Student Grades' : 'Docencia y Asesoría › Calificaciones por Estudiante'}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Student Gradebook' : 'Registro de Calificaciones por Estudiante'}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <select
                  value={selectedCourseCode}
                  onChange={(e) => setSelectedCourseCode(e.target.value)}
                  style={{ height: '40px', padding: '0 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontWeight: 600 }}
                >
                  <option value="INF-510">INF-510 — {isEn ? 'Software Engineering II' : 'Ingeniería de Software II'}</option>
                  <option value="INF-520">INF-520 — {isEn ? 'Microservices Architecture' : 'Arquitectura de Microservicios'}</option>
                  <option value="CS-50">CS-50 — {isEn ? 'Intro to Computer Science' : 'Introducción a las Ciencias de la Computación'}</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setProfNotice(isEn ? 'Grades saved successfully.' : 'Calificaciones guardadas correctamente.');
                    setTimeout(() => setProfNotice(''), 3500);
                  }}
                  className="btn-crimson"
                  style={{
                    height: '40px',
                    padding: '0 1.25rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#A41034',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Save Grades' : 'Guardar Calificaciones'}
                </button>
              </div>
            </div>

            {profNotice && (
              <div style={{
                padding: '0.75rem 1.25rem',
                borderRadius: '8px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '1.25rem'
              }}>
                {profNotice}
              </div>
            )}

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#374151' }}>
                    <th style={{ padding: '0.875rem 1.5rem' }}>{isEn ? 'Student ID' : 'Matrícula'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Student Name' : 'Estudiante'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Midterm 1 (30)' : 'P1 (30)'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Midterm 2 (30)' : 'P2 (30)'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Final Exam (40)' : 'Final (40)'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Total' : 'Nota Final'}</th>
                    <th style={{ padding: '0.875rem 1.5rem', textAlign: 'center' }}>{isEn ? 'Letter Grade' : 'Letra'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rosterGrades.map((row, idx) => {
                    const total = Number((Number(row.p1) + Number(row.p2) + Number(row.final)).toFixed(1));
                    const letter = calculateLetterGrade(total);
                    return (
                      <tr key={row.id} style={{ borderBottom: idx < rosterGrades.length - 1 ? '1px solid #e5e7eb' : 'none' }}>
                        <td style={{ padding: '1rem 1.5rem', fontWeight: 700, color: '#A41034' }}>{row.matricula}</td>
                        <td style={{ padding: '1rem 1.25rem', fontWeight: 600, color: '#111827' }}>
                          <div>{row.nombre}</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 400 }}>{td(row.recinto)}</div>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            max="30"
                            step="0.5"
                            value={row.p1}
                            onChange={(e) => {
                              const val = e.target.value;
                              setRosterGrades(prev => prev.map(r => (r.id === row.id ? { ...r, p1: val } : r)));
                            }}
                            style={{ width: '68px', height: '34px', textAlign: 'center', borderRadius: '6px', border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            max="30"
                            step="0.5"
                            value={row.p2}
                            onChange={(e) => {
                              const val = e.target.value;
                              setRosterGrades(prev => prev.map(r => (r.id === row.id ? { ...r, p2: val } : r)));
                            }}
                            style={{ width: '68px', height: '34px', textAlign: 'center', borderRadius: '6px', border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            max="40"
                            step="0.5"
                            value={row.final}
                            onChange={(e) => {
                              const val = e.target.value;
                              setRosterGrades(prev => prev.map(r => (r.id === row.id ? { ...r, final: val } : r)));
                            }}
                            style={{ width: '68px', height: '34px', textAlign: 'center', borderRadius: '6px', border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>
                          {total}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '3px 12px',
                            borderRadius: '6px',
                            background: total >= 70 ? '#ecfdf5' : '#fef2f2',
                            color: total >= 70 ? '#065f46' : '#991b1b',
                            fontWeight: 700
                          }}>
                            {letter}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'prof-attendance' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Teaching & Advising › Student Attendance' : 'Docencia y Asesoría › Control de Asistencia'}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Session Attendance Roster' : 'Control de Asistencia por Sesión'}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <select
                  value={selectedCourseCode}
                  onChange={(e) => setSelectedCourseCode(e.target.value)}
                  style={{ height: '40px', padding: '0 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontWeight: 600 }}
                >
                  <option value="INF-510">INF-510 — {isEn ? 'Software Engineering II' : 'Ingeniería de Software II'}</option>
                  <option value="INF-520">INF-520 — {isEn ? 'Microservices Architecture' : 'Arquitectura de Microservicios'}</option>
                  <option value="CS-50">CS-50 — {isEn ? 'Intro to Computer Science' : 'Introducción a las Ciencias de la Computación'}</option>
                </select>

                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  style={{ height: '40px', padding: '0 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                />

                <button
                  type="button"
                  onClick={() => {
                    setProfNotice(isEn ? 'Attendance recorded for session.' : 'Asistencia registrada correctamente.');
                    setTimeout(() => setProfNotice(''), 3500);
                  }}
                  className="btn-crimson"
                  style={{
                    height: '40px',
                    padding: '0 1.25rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#A41034',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Save Attendance' : 'Guardar Asistencia'}
                </button>
              </div>
            </div>

            {profNotice && (
              <div style={{
                padding: '0.75rem 1.25rem',
                borderRadius: '8px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '1.25rem'
              }}>
                {profNotice}
              </div>
            )}

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#374151' }}>
                    <th style={{ padding: '0.875rem 1.5rem' }}>{isEn ? 'Student ID' : 'Matrícula'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Student Name' : 'Estudiante'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Attendance Rate' : '% Asistencia'}</th>
                    <th style={{ padding: '0.875rem 1.5rem', textAlign: 'right' }}>{isEn ? 'Session Status' : 'Estado en la Sesión'}</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceRoster.map((row, idx) => (
                    <tr key={row.id} style={{ borderBottom: idx < attendanceRoster.length - 1 ? '1px solid #e5e7eb' : 'none' }}>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 700, color: '#A41034' }}>{row.matricula}</td>
                      <td style={{ padding: '1rem 1.25rem', fontWeight: 600, color: '#111827' }}>{row.nombre}</td>
                      <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600, color: '#065f46' }}>{row.rate}%</td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          {[
                            { k: 'Present', l: isEn ? 'Present' : 'Presente', bg: '#ecfdf5', col: '#065f46' },
                            { k: 'Late', l: isEn ? 'Late' : 'Tardanza', bg: '#fffbeb', col: '#92400e' },
                            { k: 'Absent', l: isEn ? 'Absent' : 'Ausente', bg: '#fef2f2', col: '#991b1b' }
                          ].map(st => {
                            const active = row.status === st.k;
                            return (
                              <button
                                key={st.k}
                                type="button"
                                onClick={() => {
                                  setAttendanceRoster(prev =>
                                    prev.map(r => (r.id === row.id ? { ...r, status: st.k } : r))
                                  );
                                }}
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: '6px',
                                  border: active ? `1.5px solid ${st.col}` : '1px solid #d1d5db',
                                  background: active ? st.bg : '#ffffff',
                                  color: active ? st.col : '#4b5563',
                                  fontSize: '0.78rem',
                                  fontWeight: active ? 700 : 500,
                                  cursor: 'pointer'
                                }}
                              >
                                {st.l}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================
            ROLE 3: ADMINISTRATOR VIEWS
           ============================================================ */}

        {activeSection === 'admin-students' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Admin › Student Directory & Registration' : 'Administración › Directorio y Registro de Estudiantes'}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Student Directory & Enrollment Management' : 'Gestión y Registro de Estudiantes'}
              </h1>

              <button
                type="button"
                onClick={() => setNewStudentModal(true)}
                className="btn-crimson"
                style={{
                  background: '#A41034',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.6rem 1.25rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>+</span>
                <span>{isEn ? 'Register New Student' : 'Registrar Nuevo Estudiante'}</span>
              </button>
            </div>

            {adminNotice && (
              <div style={{
                padding: '0.75rem 1.25rem',
                borderRadius: '8px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '1.25rem'
              }}>
                {adminNotice}
              </div>
            )}

            <div style={{
              background: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              height: '48px',
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '1.5rem'
            }}>
              <IconSearch size={17} color="#6b7280" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder={isEn ? 'Filter students by name, ID, program, or campus...' : 'Filtrar estudiantes por nombre, matrícula, carrera o recinto...'}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#374151' }}>
                    <th style={{ padding: '0.875rem 1.5rem' }}>{isEn ? 'Student ID' : 'Matrícula'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Full Name' : 'Nombre Completo'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Program' : 'Carrera'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Campus' : 'Recinto'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Status' : 'Estado'}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminStudents
                    .filter(s =>
                      `${s.nombres} ${s.apellidos} ${s.matricula} ${s.carrera} ${s.recintoNombre}`
                        .toLowerCase()
                        .includes(adminSearch.toLowerCase())
                    )
                    .map((s, idx) => (
                      <tr key={s.id || idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem 1.5rem', fontWeight: 700, color: '#A41034' }}>{s.matricula}</td>
                        <td style={{ padding: '1rem 1.25rem', fontWeight: 600, color: '#111827' }}>
                          <div>{s.nombres} {s.apellidos}</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 400 }}>{s.email}</div>
                        </td>
                        <td style={{ padding: '1rem 1.25rem', color: '#374151' }}>{td(s.carrera)}</td>
                        <td style={{ padding: '1rem 1.25rem', color: '#374151' }}>{td(s.recintoNombre)}</td>
                        <td style={{ padding: '1rem 1.25rem' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 10px',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: '#ecfdf5',
                            color: '#065f46',
                            border: '1px solid #a7f3d0'
                          }}>
                            {isEn ? 'Active' : 'Activo'}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'admin-classrooms' && (
          <CampusLocator apiBase={apiBase} userRecintoId={1} />
        )}

        {activeSection === 'admin-transcripts' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Admin › Grade Records Audit' : 'Administración › Auditoría de Calificaciones'}
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 1.5rem 0' }}>
              {isEn ? 'Institutional Grade Records Audit' : 'Auditoría Institucional de Calificaciones'}
            </h1>
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#374151' }}>
                    <th style={{ padding: '0.875rem 1.5rem' }}>{isEn ? 'Student ID' : 'Matrícula'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Student' : 'Estudiante'}</th>
                    <th style={{ padding: '0.875rem 1.25rem' }}>{isEn ? 'Course' : 'Asignatura'}</th>
                    <th style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>{isEn ? 'Total Score' : 'Nota Final'}</th>
                    <th style={{ padding: '0.875rem 1.5rem', textAlign: 'center' }}>{isEn ? 'Status' : 'Estado'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rosterGrades.map((r, i) => {
                    const tot = Number((Number(r.p1) + Number(r.p2) + Number(r.final)).toFixed(1));
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem 1.5rem', fontWeight: 700, color: '#A41034' }}>{r.matricula}</td>
                        <td style={{ padding: '1rem 1.25rem', fontWeight: 600 }}>{r.nombre}</td>
                        <td style={{ padding: '1rem 1.25rem' }}>INF-510 — {td('Ingeniería de Software II')}</td>
                        <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 700 }}>{tot}</td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                          <span style={{
                            padding: '2px 10px',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: '#ecfdf5',
                            color: '#065f46'
                          }}>
                            {isEn ? 'Passed' : 'Aprobado'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'admin-announcements' && (
          <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
            <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
              {isEn ? 'Admin › Campus Announcements' : 'Administración › Avisos Institucionales'}
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: '0 0 1.5rem 0' }}>
              {isEn ? 'Official Campus Announcements' : 'Gestión de Avisos Institucionales'}
            </h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {announcements.map(ann => (
                <div
                  key={ann.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    padding: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
                      {isEn ? ann.titleEn : ann.titleEs}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#A41034', fontWeight: 600 }}>
                      {td(ann.campus)} · {ann.date}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: 0 }}>
                    {isEn ? ann.descEn : ann.descEs}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          MODALS (Images 6, 8, 9)
         ============================================================ */}

      {/* Modal 1: Request Unofficial Transcript (Exact Replica of Image 6) */}
      {transcriptModalOpen && (
        <div
          onClick={() => setTranscriptModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              maxWidth: '450px',
              width: '100%',
              padding: '2.25rem 2rem',
              position: 'relative',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
            }}
          >
            <button
              type="button"
              onClick={() => setTranscriptModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '18px', background: 'none', border: 'none', fontSize: '1.1rem', color: '#6b7280', cursor: 'pointer' }}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ color: '#9ca3af', marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
                {isEn ? 'Request Unofficial Transcript' : 'Solicitar Récord de Notas No Oficial'}
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
                {isEn
                  ? 'Generating an unofficial transcript may take a few moments.'
                  : 'La generación de tu récord de calificaciones no oficial tomará unos segundos.'}
              </p>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', color: '#4b5563', marginBottom: '6px' }}>
                {isEn ? 'Unofficial Transcript Type' : 'Tipo de Récord'}
              </label>
              <select
                value={transcriptType}
                onChange={(e) => setTranscriptType(e.target.value)}
                style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.875rem', color: '#111827' }}
              >
                <option value="">{isEn ? 'Select a Transcript Type' : 'Selecciona un tipo de documento'}</option>
                <option value="pdf">{isEn ? 'Standard Unofficial Transcript (PDF)' : 'Récord Académico Completo (PDF)'}</option>
                <option value="term">{isEn ? 'Term Grade Summary' : 'Resumen de Calificaciones del Periodo'}</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => {
                  setTranscriptModalOpen(false);
                  window.print();
                }}
                style={{
                  width: '100%',
                  background: '#99272d',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Submit Request' : 'Enviar Solicitud'}
              </button>
              <button
                type="button"
                onClick={() => setTranscriptModalOpen(false)}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  color: '#111827',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Drop Enrolled Class (Exact Replica of Image 8) */}
      {dropModalCourse && (
        <div
          onClick={() => setDropModalCourse(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              maxWidth: '450px',
              width: '100%',
              padding: '2.25rem 2rem',
              position: 'relative',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
            }}
          >
            <button
              type="button"
              onClick={() => setDropModalCourse(null)}
              style={{ position: 'absolute', top: '16px', right: '18px', background: 'none', border: 'none', fontSize: '1.1rem', color: '#6b7280', cursor: 'pointer' }}
            >
              ✕
            </button>

            <div style={{ color: '#9ca3af', marginBottom: '0.85rem', display: 'flex', justifyContent: 'center' }}>
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
              {isEn ? 'Drop Enrolled Class' : 'Retirar Asignatura Inscrita'}
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: '0 0 1.5rem 0' }}>
              {isEn
                ? `Are you sure you want to drop ${td(dropModalCourse.title)} (${dropModalCourse.code})?`
                : `¿Estás seguro de que deseas retirar ${td(dropModalCourse.title)} (${dropModalCourse.code})?`}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => {
                  setEnrolledList(prev => prev.filter(c => c.id !== dropModalCourse.id));
                  setDropModalCourse(null);
                }}
                style={{
                  width: '100%',
                  background: '#99272d',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? "Yes, I'm sure" : 'Sí, retirar asignatura'}
              </button>
              <button
                type="button"
                onClick={() => setDropModalCourse(null)}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  color: '#111827',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'No, cancel' : 'No, cancelar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Swap the Course (Exact Replica of Image 9) */}
      {swapModalCourse && (
        <div
          onClick={() => setSwapModalCourse(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              maxWidth: '460px',
              width: '100%',
              padding: '2.25rem 2rem',
              position: 'relative',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
            }}
          >
            <button
              type="button"
              onClick={() => setSwapModalCourse(null)}
              style={{ position: 'absolute', top: '16px', right: '18px', background: 'none', border: 'none', fontSize: '1.1rem', color: '#6b7280', cursor: 'pointer' }}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={{ color: '#9ca3af', marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                  <polyline points="7 23 3 19 7 15" />
                  <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.75rem 0' }}>
                {isEn ? 'Swap the Course' : 'Cambiar Asignatura'}
              </h3>
            </div>

            <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#111827', lineHeight: 1.5, margin: '0 0 0.75rem 0' }}>
              {isEn
                ? `If the selected course is available, you'll be enrolled in it, and ${td(swapModalCourse.title)} will be removed from your schedule automatically.`
                : `Si la asignatura seleccionada tiene cupo disponible, quedarás inscrito automáticamente y ${td(swapModalCourse.title)} se retirará de tu horario.`}
            </p>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', margin: '0 0 1.25rem 0' }}>
              {isEn
                ? "You'll get a confirmation once the change is complete."
                : 'Recibirás una confirmación tan pronto se complete el cambio.'}
            </p>

            <select
              value={swapTargetCode}
              onChange={(e) => setSwapTargetCode(e.target.value)}
              style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.875rem', marginBottom: '1.25rem' }}
            >
              <option value="COMPSCI 124">COMPSCI 124 — {isEn ? 'Data Structures and Algorithms' : 'Estructuras de Datos y Algoritmos'}</option>
              <option value="CS 50">CS 50 — {isEn ? 'Introduction to Computer Science' : 'Introducción a las Ciencias de la Computación'}</option>
            </select>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => {
                  setEnrolledList(prev =>
                    prev.map(c =>
                      c.id === swapModalCourse.id
                        ? {
                            ...c,
                            code: swapTargetCode,
                            title: swapTargetCode === 'CS 50' ? 'Introduction to Computer Science' : 'Estructuras de Datos y Algoritmos'
                          }
                        : c
                    )
                  );
                  setSwapModalCourse(null);
                }}
                style={{
                  width: '100%',
                  background: '#99272d',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Confirm Swap' : 'Confirmar Cambio'}
              </button>
              <button
                type="button"
                onClick={() => setSwapModalCourse(null)}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  color: '#111827',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Admin Register New Student */}
      {newStudentModal && (
        <div
          onClick={() => setNewStudentModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '520px',
              width: '100%',
              padding: '2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Register New Student' : 'Registrar Nuevo Estudiante'}
              </h3>
              <button
                type="button"
                onClick={() => setNewStudentModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.1rem', color: '#9ca3af', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateStudentAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                    {isEn ? 'Student ID' : 'Matrícula'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formEstudiante.matricula}
                    onChange={(e) => setFormEstudiante({ ...formEstudiante, matricula: e.target.value })}
                    style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                    {isEn ? 'Program' : 'Carrera'}
                  </label>
                  <select
                    value={formEstudiante.carrera}
                    onChange={(e) => setFormEstudiante({ ...formEstudiante, carrera: e.target.value })}
                    style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff' }}
                  >
                    <option value="Ingeniería de Software">{isEn ? 'Software Engineering' : 'Ingeniería de Software'}</option>
                    <option value="Ingeniería de Sistemas">{isEn ? 'Systems Engineering' : 'Ingeniería de Sistemas'}</option>
                    <option value="Ciencias de la Computación">{isEn ? 'Computer Science' : 'Ciencias de la Computación'}</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                    {isEn ? 'First Name' : 'Nombres'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formEstudiante.nombres}
                    onChange={(e) => setFormEstudiante({ ...formEstudiante, nombres: e.target.value })}
                    style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                    {isEn ? 'Last Name' : 'Apellidos'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formEstudiante.apellidos}
                    onChange={(e) => setFormEstudiante({ ...formEstudiante, apellidos: e.target.value })}
                    style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                  {isEn ? 'Institutional Email' : 'Correo Institucional'}
                </label>
                <input
                  type="email"
                  required
                  value={formEstudiante.email}
                  onChange={(e) => setFormEstudiante({ ...formEstudiante, email: e.target.value })}
                  style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>
                  {isEn ? 'Campus' : 'Recinto'}
                </label>
                <select
                  value={formEstudiante.recintoId}
                  onChange={(e) => setFormEstudiante({ ...formEstudiante, recintoId: parseInt(e.target.value, 10) })}
                  style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff' }}
                >
                  <option value={1}>{isEn ? 'Main Campus (Santo Domingo)' : 'Sede Central (Santo Domingo)'}</option>
                  <option value={2}>{isEn ? 'Santiago Campus' : 'Recinto Santiago'}</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setNewStudentModal(false)}
                  style={{ padding: '0.5rem 1.25rem', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="btn-crimson"
                  style={{ padding: '0.5rem 1.5rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
                >
                  {isEn ? 'Register Student' : 'Guardar Estudiante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5: Pay Student Account Balance */}
      {paymentModalOpen && (
        <div
          onClick={() => setPaymentModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '420px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.75rem 0' }}>
              {isEn ? 'Confirm Tuition Payment' : 'Confirmar Pago de Balance'}
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              {isEn
                ? 'Process payment of $64.00 for Term 2026-C3 using your registered bank account?'
                : '¿Procesar pago de $64.00 correspondiente al balance neto del periodo 2026-C3?'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                style={{ padding: '0.5rem 1.1rem', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountPaid(true);
                  setPaymentModalOpen(false);
                }}
                className="btn-crimson"
                style={{ padding: '0.5rem 1.35rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Confirm $64.00' : 'Confirmar $64.00'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 6: What-If Report (Dynamic User Credit Simulation) */}
      {whatIfOpen && (
        <div
          onClick={() => setWhatIfOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '510px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
              {isEn ? 'Run What-If Advising Report' : 'Simulador de Cambio de Concentración'}
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.5, marginBottom: '1rem' }}>
              {isEn
                ? `Simulate how your ${totalProgressCredits} total credits (${takenCredits} completed + ${inProgressCredits} in progress) apply toward an alternative concentration.`
                : `Simula cómo tus ${totalProgressCredits} créditos totales (${takenCredits} aprobados + ${inProgressCredits} en curso) se convalidan hacia otra concentración.`}
            </p>
            <select
              value={whatIfTargetMajor}
              onChange={(e) => setWhatIfTargetMajor(e.target.value)}
              style={{ width: '100%', height: '40px', padding: '0 12px', borderRadius: '6px', border: '1px solid #d1d5db', marginBottom: '1rem', fontSize: '0.875rem' }}
            >
              <option value="cs-ai">{isEn ? 'Computer Science & Artificial Intelligence' : 'Ciencias de la Computación e Inteligencia Artificial'}</option>
              <option value="ds-sys">{isEn ? 'Data Science & Systems Engineering' : 'Ciencia de Datos e Ingeniería de Sistemas'}</option>
              <option value="cyber">{isEn ? 'Cybersecurity & Distributed Cloud Systems' : 'Ciberseguridad y Sistemas en la Nube'}</option>
            </select>

            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem 1.15rem',
              marginBottom: '1.25rem',
              fontSize: '0.8125rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Transferable Credits:' : 'Créditos Convalidables:'}</span>
                <strong style={{ color: '#065f46' }}>
                  {whatIfTargetMajor === 'cs-ai'
                    ? totalProgressCredits
                    : whatIfTargetMajor === 'ds-sys'
                    ? Math.max(0, totalProgressCredits - 4)
                    : Math.max(0, totalProgressCredits - 8)}{' '}
                  / {totalRequiredCredits}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Projected Cumulative GPA:' : 'GPA Proyectado:'}</span>
                <strong style={{ color: '#111827' }}>{computedGpa}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Remaining Credits Needed:' : 'Créditos Restantes:'}</span>
                <strong style={{ color: '#A41034' }}>
                  {Math.max(
                    0,
                    totalRequiredCredits -
                      (whatIfTargetMajor === 'cs-ai'
                        ? totalProgressCredits
                        : whatIfTargetMajor === 'ds-sys'
                        ? Math.max(0, totalProgressCredits - 4)
                        : Math.max(0, totalProgressCredits - 8))
                  )}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setWhatIfOpen(false)}
                className="btn-crimson"
                style={{ padding: '0.5rem 1.35rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Done' : 'Aceptar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 7: Official Form Petition Submission Modal */}
      {activeFormModal && (
        <div
          onClick={() => setActiveFormModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
              {isEn ? activeFormModal.titleEn : activeFormModal.titleEs}
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.5, marginBottom: '1rem' }}>
              {isEn ? activeFormModal.descEn : activeFormModal.descEs}
            </p>

            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '0.85rem 1rem',
              marginBottom: '1rem',
              fontSize: '0.8125rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <div>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Applicant:' : 'Solicitante:'}</span>{' '}
                <strong>{user?.nombres} {user?.apellidos} (HUID: {user?.matricula})</strong>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Program & Credits:' : 'Programa y Créditos:'}</span>{' '}
                <strong>{td(user?.carrera || 'Ingeniería de Software')} · {totalProgressCredits} cr · GPA {computedGpa}</strong>
              </div>
            </div>

            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
              {isEn ? 'Additional Remarks / Academic Reason' : 'Observaciones o Justificación Académica'}
            </label>
            <textarea
              rows={3}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder={isEn ? 'Enter details for the Office of the Registrar...' : 'Escribe los detalles para Registro Académico...'}
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.84rem',
                marginBottom: '1.25rem'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setActiveFormModal(null)}
                style={{ padding: '0.5rem 1.15rem', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedFormsHistory(prev => [
                    {
                      id: `frm-${Date.now()}`,
                      titleEn: activeFormModal.titleEn,
                      titleEs: activeFormModal.titleEs,
                      date: 'Nov 22, 2026',
                      statusEn: 'Submitted · In Review',
                      statusEs: 'Enviado · En Revisión'
                    },
                    ...prev
                  ]);
                  setActiveFormModal(null);
                  setShowFormsHistory(true);
                }}
                style={{ padding: '0.5rem 1.35rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Submit Petition' : 'Enviar Solicitud'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 8: Edit Contact Address or Phone */}
      {editContactModal && (
        <div
          onClick={() => setEditContactModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '460px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 1rem 0' }}>
              {editContactModal.mode === 'edit-phone'
                ? (isEn ? 'Update Mobile Phone' : 'Actualizar Teléfono Celular')
                : editContactModal.mode === 'add-address'
                ? (isEn ? 'Add New Address' : 'Añadir Nueva Dirección')
                : (isEn ? 'Edit Address' : 'Editar Dirección')}
            </h3>

            <input
              type="text"
              value={editContactModal.val}
              onChange={(e) => setEditContactModal({ ...editContactModal, val: e.target.value })}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.875rem',
                marginBottom: '1.25rem'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setEditContactModal(null)}
                style={{ padding: '0.5rem 1.15rem', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editContactModal.mode === 'edit-phone') {
                    setContactPhone(editContactModal.val);
                  } else if (editContactModal.mode === 'add-address') {
                    if (editContactModal.val.trim()) {
                      setContactAddresses(prev => [
                        ...prev,
                        {
                          id: `addr-${Date.now()}`,
                          typeEn: editContactModal.typeEn,
                          typeEs: editContactModal.typeEs,
                          val: editContactModal.val.trim(),
                          preferred: false
                        }
                      ]);
                    }
                  } else if (editContactModal.mode === 'edit-address') {
                    setContactAddresses(prev =>
                      prev.map(a => (a.id === editContactModal.id ? { ...a, val: editContactModal.val } : a))
                    );
                  }
                  setEditContactModal(null);
                }}
                style={{ padding: '0.5rem 1.35rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Save Changes' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 9: Financial Aid Work-Study & Aid Decision Details */}
      {finAidModalType && (
        <div
          onClick={() => setFinAidModalType(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '480px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.75rem 0' }}>
              {finAidModalType === 'work-study'
                ? (isEn ? 'Federal & Campus Work-Study Eligibility' : 'Elegibilidad del Programa Estudio y Trabajo')
                : (isEn ? 'Financial Aid Award Decision Details' : 'Resolución Oficial de Asistencia Financiera')}
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.55, marginBottom: '1.25rem' }}>
              {finAidModalType === 'work-study'
                ? (isEn
                    ? `Student ${user?.nombres} ${user?.apellidos} (HUID: ${user?.matricula}) is approved for up to $3,500.00 in academic year Campus Work-Study research and teaching assistantship positions.`
                    : `El estudiante ${user?.nombres} ${user?.apellidos} (HUID: ${user?.matricula}) cuenta con aprobación activa de hasta $3,500.00 anuales para plazas de ayudantía docente e investigación en el campus.`)
                : (isEn
                    ? 'Your Harvard College Scholarship & Grant package of $92,034.00 covers 96.3% of total budgeted tuition, housing, food, and health insurance for the current academic year.'
                    : 'Tu paquete de Beca y Subvención Institucional de $92,034.00 cubre el 96.3% del costo total presupuestado de matrícula, alojamiento, alimentación y seguro médico del año académico.')}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setFinAidModalType(null)}
                style={{ padding: '0.5rem 1.35rem', borderRadius: '6px', border: 'none', background: '#A41034', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
