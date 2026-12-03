import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  SchoolShield,
  IconSearch,
  IconSliders,
  IconChevronRight,
  IconEyeOff,
  IconTransfer,
  IconCalendar
} from './CrimsonIcons';
import { StudentDashboard } from './StudentDashboard';

export const CourseCatalog = ({
  initialTab = 'courses',
  initialSearchQuery = '',
  user,
  onUpdateAvatar,
  onTabChange,
  onOpenRegistration,
  onSelectSchool,
  onCartAdd,
  cartItems: externalCartItems,
  onToggleCart: externalOnToggleCart,
  savedItems: externalSavedItems,
  onToggleSave: externalOnToggleSave,
  enrolledCourses,
  onUpdateEnrolledCourses,
  studentGradeMap = {}
}) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery || '');
  const [selectedSchool, setSelectedSchool] = useState('All Schools');
  const [selectedTerm, setSelectedTerm] = useState('All Terms');
  const [activeInfoModal, setActiveInfoModal] = useState(null);
  const [sortBy, setSortBy] = useState('relevance');
  const [expandedGradeCode, setExpandedGradeCode] = useState(null);

  // Interactive Left Sidebar Facet States
  const [openFacets, setOpenFacets] = useState({
    term: true,
    session: false,
    school: true,
    department: false,
    subject: false,
    pattern: false,
    level: false
  });
  const [facetTerms, setFacetTerms] = useState([]);
  const [facetSessions, setFacetSessions] = useState([]);
  const [facetSchools, setFacetSchools] = useState([]);
  const [facetDepartments, setFacetDepartments] = useState([]);
  const [facetSubjects, setFacetSubjects] = useState([]);
  const [facetPatterns, setFacetPatterns] = useState([]);
  const [facetLevels, setFacetLevels] = useState([]);

  const toggleFacetOpen = (key) => {
    setOpenFacets(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleFacetValue = (setter, value) => {
    setter(prev => (prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]));
  };

  // Authenticated Course Search states
  const [byMyRequirements, setByMyRequirements] = useState(false);
  const [activeReqCategory, setActiveReqCategory] = useState('gened');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'
  const [localCartItems, setLocalCartItems] = useState(['INF 510']);
  const [localSavedItems, setLocalSavedItems] = useState([]);

  const cartItems = externalCartItems || localCartItems;
  const savedItems = externalSavedItems || localSavedItems;

  useEffect(() => {
    if (typeof initialSearchQuery === 'string') {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  // Advanced Search Filter State
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [advDepartment, setAdvDepartment] = useState('');
  const [advSubject, setAdvSubject] = useState('');
  const [advInstructor, setAdvInstructor] = useState('');
  const [advCrossReg, setAdvCrossReg] = useState('');
  const [advLocation, setAdvLocation] = useState('');
  const [advSession, setAdvSession] = useState('');
  const [advTimeStart, setAdvTimeStart] = useState('');
  const [advTimeEnd, setAdvTimeEnd] = useState('');
  const [advCreditsMin, setAdvCreditsMin] = useState('');
  const [advCreditsMax, setAdvCreditsMax] = useState('');
  const [advInstructionMode, setAdvInstructionMode] = useState('');
  const [onlyOffered, setOnlyOffered] = useState(true);
  const [selectedDays, setSelectedDays] = useState(['M', 'W']);

  const searchInputRef = useRef(null);

  // Native shortcut: ctrl + / or cmd + / focuses the search box
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // If user is logged in and viewing the Student / Professor / Admin Portal tab
  if (user && initialTab !== 'courses') {
    return (
      <StudentDashboard
        user={user}
        onUpdateAvatar={onUpdateAvatar}
        initialSection={initialTab}
        onNavigateToCourseSearch={() => onTabChange?.('courses')}
        enrolledCourses={enrolledCourses}
        onUpdateEnrolledCourses={onUpdateEnrolledCourses}
      />
    );
  }

  const allDaysList = ['SU', 'M', 'T', 'W', 'TH', 'F', 'S'];

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSelectAllDays = () => {
    if (selectedDays.length === allDaysList.length) {
      setSelectedDays([]);
    } else {
      setSelectedDays([...allDaysList]);
    }
  };

  const handleClearFilters = () => {
    setAdvDepartment('');
    setAdvSubject('');
    setAdvInstructor('');
    setAdvCrossReg('');
    setAdvLocation('');
    setAdvSession('');
    setAdvTimeStart('');
    setAdvTimeEnd('');
    setAdvCreditsMin('');
    setAdvCreditsMax('');
    setAdvInstructionMode('');
    setOnlyOffered(true);
    setSelectedDays([]);
    setSearchQuery('');
    setSelectedSchool('All Schools');
    setSelectedTerm('All Terms');
  };

  const schools = [
    {
      name: isEn ? 'Faculty of Arts & Sciences' : 'Facultad de Artes y Ciencias',
      code: 'FAS',
      coursesCount: 1420
    },
    {
      name: isEn ? 'Graduate School of Design' : 'Escuela de Posgrado en Diseño',
      code: 'GSD',
      coursesCount: 380
    },
    {
      name: isEn ? 'Business School Doctoral' : 'Escuela de Negocios (Doctorado)',
      code: 'HBSD',
      coursesCount: 120
    },
    {
      name: isEn ? 'Business School MBA' : 'Escuela de Negocios (MBA)',
      code: 'HBSM',
      coursesCount: 450
    },
    {
      name: isEn ? 'Harvard Divinity School' : 'Escuela de Teología',
      code: 'HDS',
      coursesCount: 210
    },
    {
      name: isEn ? 'Graduate School of Education' : 'Escuela de Posgrado en Educación',
      code: 'HGSE',
      coursesCount: 310
    },
    {
      name: isEn ? 'Harvard Kennedy School' : 'Escuela de Gobierno Kennedy',
      code: 'HKS',
      coursesCount: 520
    },
    {
      name: isEn ? 'Harvard Law School' : 'Escuela de Derecho',
      code: 'HLS',
      coursesCount: 640
    },
    {
      name: isEn ? 'Harvard Medical School' : 'Escuela de Medicina',
      code: 'HMS',
      coursesCount: 490
    }
  ];

  const sampleCourses = [
    {
      code: 'CS 50',
      title: isEn ? 'Introduction to Computer Science' : 'Introducción a las Ciencias de la Computación',
      school: 'FAS',
      department: isEn ? 'Computer Science' : 'Ciencias de la Computación',
      departmentKey: 'Computer Science',
      subjectKey: 'Computer Science',
      levelKey: 'Introductory',
      patternKey: 'M/W',
      termKey: 'Fall',
      sessionKey: 'Full Term',
      term: isEn ? 'Fall' : 'Otoño',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'David J. Malan',
      initials: 'DM',
      credits: 4,
      days: ['M', 'W'],
      time: '10:30am - 11:45am',
      location: 'Sanders Theatre',
      description: isEn
        ? 'An introduction to the intellectual enterprises of computer science and the art of programming in C, Python, SQL, and JavaScript.'
        : 'Una introducción a las empresas intelectuales de las ciencias de la computación y el arte de la programación en C, Python, SQL y JavaScript.'
    },
    {
      code: 'INF 510',
      title: isEn ? 'Software Engineering II' : 'Ingeniería de Software II',
      school: 'FAS',
      department: isEn ? 'Computer Science' : 'Ciencias de la Computación',
      departmentKey: 'Computer Science',
      subjectKey: 'Software Engineering',
      levelKey: 'Graduate (500+)',
      patternKey: 'M/W',
      termKey: 'Fall',
      sessionKey: 'Full Term',
      term: isEn ? 'Fall' : 'Otoño',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'David J. Malan',
      initials: 'DM',
      credits: 4,
      days: ['M', 'W'],
      time: '9:00am - 10:15am',
      location: 'A-101 · Edificio A',
      description: isEn
        ? 'Advanced software design principles, modular architecture, automated testing, continuous integration, and enterprise system verification.'
        : 'Principios avanzados de diseño de software, arquitectura modular, pruebas automatizadas, integración continua y verificación de sistemas.'
    },
    {
      code: 'INF 520',
      title: isEn ? 'Microservices Architecture & Distributed Systems' : 'Arquitectura de Microservicios y Sistemas Distribuidos',
      school: 'FAS',
      department: isEn ? 'Engineering Sciences' : 'Ciencias de la Ingeniería',
      departmentKey: 'Engineering Sciences',
      subjectKey: 'Software Engineering',
      levelKey: 'Graduate (500+)',
      patternKey: 'T/TH',
      termKey: 'Fall',
      sessionKey: 'Full Term',
      term: isEn ? 'Fall' : 'Otoño',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'James Waldo',
      initials: 'JW',
      credits: 4,
      days: ['T', 'TH'],
      time: '9:45am - 11:45am',
      location: 'B-105 · Edificio B',
      description: isEn
        ? 'Design and implementation of distributed cloud architectures, API gateways, service discovery, fault tolerance, and database procedures.'
        : 'Diseño e implementación de arquitecturas distribuidas, pasarelas de API, descubrimiento de servicios, tolerancia a fallos y procedimientos en bases de datos.'
    },
    {
      code: 'COMPSCI 124',
      title: isEn ? 'Data Structures and Algorithms' : 'Estructuras de Datos y Algoritmos',
      school: 'FAS',
      department: isEn ? 'Computer Science' : 'Ciencias de la Computación',
      departmentKey: 'Computer Science',
      subjectKey: 'Computer Science',
      levelKey: 'Intermediate (100-200)',
      patternKey: 'M/W/F',
      termKey: 'Fall',
      sessionKey: 'Full Term',
      term: isEn ? 'Fall' : 'Otoño',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'Michael Mitzenmacher',
      initials: 'MM',
      credits: 4,
      days: ['M', 'W', 'F'],
      time: '11:00am - 12:15pm',
      location: 'A-202 · Edificio A',
      description: isEn
        ? 'Rigorous analysis of algorithmic complexity, graph algorithms, dynamic programming, randomized structures, and optimization.'
        : 'Análisis riguroso de complejidad algorítmica, algoritmos de grafos, programación dinámica, estructuras aleatorizadas y optimización.'
    },
    {
      code: 'COMPSCI 181',
      title: isEn ? 'Machine Learning & Artificial Intelligence' : 'Aprendizaje Automático e Inteligencia Artificial',
      school: 'FAS',
      department: isEn ? 'Computer Science' : 'Ciencias de la Computación',
      departmentKey: 'Computer Science',
      subjectKey: 'Artificial Intelligence',
      levelKey: 'Intermediate (100-200)',
      patternKey: 'T/TH',
      termKey: 'Spring',
      sessionKey: 'Full Term',
      term: isEn ? 'Spring' : 'Primavera',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'Alexander Rush',
      initials: 'AR',
      credits: 4,
      days: ['T', 'TH'],
      time: '1:30pm - 2:45pm',
      location: 'Northwest B103',
      description: isEn
        ? 'Probabilistic models, deep neural networks, natural language processing, reinforcement learning, and modern generative AI.'
        : 'Modelos probabilísticos, redes neuronales profundas, procesamiento de lenguaje natural, aprendizaje por refuerzo e IA generativa.'
    },
    {
      code: 'NEUROBIO 215',
      title: isEn ? 'The Discipline of Neurobiology' : 'La Disciplina de la Neurobiología',
      school: 'HMS',
      department: isEn ? 'Neurobiology' : 'Neurobiología',
      departmentKey: 'Neurobiology',
      subjectKey: 'Neuroscience',
      levelKey: 'Intermediate (100-200)',
      patternKey: 'T/TH',
      termKey: 'Fall',
      sessionKey: 'Full Term',
      term: isEn ? 'Fall' : 'Otoño',
      session: isEn ? 'Full Term' : 'Periodo Completo',
      instructor: 'Michael Greenberg',
      initials: 'MG',
      credits: 4,
      days: ['T', 'TH'],
      time: '12:00pm - 2:45pm',
      location: 'Goldenson 122',
      description: isEn
        ? 'Exploration of neural circuits, synaptic plasticity, molecular neurogenetics, and mechanisms underlying neurological disorders.'
        : 'Exploración de circuitos neuronales, plasticidad sináptica, neurogenética molecular y mecanismos de los trastornos neurológicos.'
    }
  ];

  const filteredCourses = sampleCourses
    .filter(c => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query ||
        c.code.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query) ||
        c.instructor.toLowerCase().includes(query) ||
        c.department.toLowerCase().includes(query);
      const matchesSchool = selectedSchool === 'All Schools' || c.school === selectedSchool;
      const matchesTermTop = selectedTerm === 'All Terms' ||
        (selectedTerm.toLowerCase().includes('fall') && c.termKey === 'Fall') ||
        (selectedTerm.toLowerCase().includes('spring') && c.termKey === 'Spring');
      const matchesInstructor = !advInstructor || c.instructor.toLowerCase().includes(advInstructor.toLowerCase());
      const matchesFacetTerm = facetTerms.length === 0 || facetTerms.includes(c.termKey);
      const matchesFacetSession = facetSessions.length === 0 || facetSessions.includes(c.sessionKey);
      const matchesFacetSchool = facetSchools.length === 0 || facetSchools.includes(c.school);
      const matchesFacetDept = facetDepartments.length === 0 || facetDepartments.includes(c.departmentKey);
      const matchesFacetSubj = facetSubjects.length === 0 || facetSubjects.includes(c.subjectKey);
      const matchesFacetPattern = facetPatterns.length === 0 || facetPatterns.includes(c.patternKey);
      const matchesFacetLevel = facetLevels.length === 0 || facetLevels.includes(c.levelKey);

      return (
        matchesSearch &&
        matchesSchool &&
        matchesTermTop &&
        matchesInstructor &&
        matchesFacetTerm &&
        matchesFacetSession &&
        matchesFacetSchool &&
        matchesFacetDept &&
        matchesFacetSubj &&
        matchesFacetPattern &&
        matchesFacetLevel
      );
    })
    .sort((a, b) => {
      if (sortBy === 'code') return a.code.localeCompare(b.code);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

  const getCourseLiveGrades = (code) => {
    if (studentGradeMap && studentGradeMap[code]) {
      return studentGradeMap[code];
    }
    const defaults = {
      'INF 510': { p1: 28.5, p2: 27.0, final: 35.0, attendance: 96 },
      'INF 520': { p1: 29.0, p2: 28.0, final: 37.0, attendance: 98 },
      'COMPSCI 124': { p1: 27.5, p2: 26.5, final: 34.0, attendance: 94 },
      'COMPSCI 181': { p1: 28.0, p2: 27.5, final: 35.5, attendance: 95 },
      'CS 50': { p1: 29.5, p2: 29.0, final: 38.0, attendance: 100 },
      'NEUROBIO 215': { p1: 26.5, p2: 27.0, final: 34.5, attendance: 93 }
    };
    return defaults[code] || { p1: 28.0, p2: 27.0, final: 35.0, attendance: 95 };
  };

  const handleToggleCart = (code) => {
    if (externalOnToggleCart) {
      externalOnToggleCart(code);
      return;
    }
    if (cartItems.includes(code)) {
      setLocalCartItems(cartItems.filter(i => i !== code));
      onCartAdd?.(cartItems.length - 1);
    } else {
      setLocalCartItems([...cartItems, code]);
      onCartAdd?.(cartItems.length + 1);
    }
  };

  const handleToggleSave = (code) => {
    if (externalOnToggleSave) {
      externalOnToggleSave(code);
      return;
    }
    if (savedItems.includes(code)) {
      setLocalSavedItems(savedItems.filter(i => i !== code));
    } else {
      setLocalSavedItems([...savedItems, code]);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div style={{
      maxWidth: '1440px',
      margin: '0 auto',
      padding: '3rem 2.5rem 5rem',
      width: '100%'
    }}>
      <div style={{ animation: 'menuFadeIn 0.25s ease' }}>
        {/* Title Row: "Search Courses" + (When logged in: "By My Requirements" toggle) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          marginBottom: '1.5rem',
          flexWrap: 'wrap'
        }}>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: '#111827',
            margin: 0,
            letterSpacing: '-0.02em'
          }}>
            {isEn ? 'Search Courses' : 'Buscar Cursos'}
          </h1>

          {user && (
            <div
              onClick={() => setByMyRequirements(prev => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <div style={{
                width: '42px',
                height: '24px',
                borderRadius: '12px',
                background: byMyRequirements ? '#A41034' : '#e5e7eb',
                position: 'relative',
                transition: 'background 0.2s ease'
              }}>
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  position: 'absolute',
                  top: '3px',
                  left: byMyRequirements ? '21px' : '3px',
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#111827' }}>
                {isEn ? 'By My Requirements' : 'Por Mis Requisitos'}
              </span>
            </div>
          )}
        </div>

        {/* If "By My Requirements" is toggled ON */}
        {user && byMyRequirements && (
          <div style={{ marginBottom: '2.5rem', animation: 'menuFadeIn 0.2s ease' }}>
            <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: '0 0 1.25rem 0' }}>
              {isEn
                ? 'Use this report along with the advising report. The search results will display the currently scheduled courses as well as the completed courses that meet the requirements.'
                : 'Utiliza este panel junto con tu reporte de asesoría. Los resultados mostrarán los cursos programados y completados que cumplen con tus requisitos académicos.'}
            </p>

            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '1.75rem',
              display: 'grid',
              gridTemplateColumns: '250px 1fr',
              gap: '2rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <div style={{ borderRight: '1px solid #e5e7eb', paddingRight: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, marginBottom: '0.75rem' }}>
                    {isEn ? 'Requirements' : 'Requisitos'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {[
                      { k: 'college', l: isEn ? 'College Requirements' : 'Requisitos de Grado' },
                      { k: 'gened', l: isEn ? 'General Education Requirements' : 'Requisitos de Educación General', check: true },
                      { k: 'div', l: isEn ? 'Divisional Distribution Requirements' : 'Distribución Divisional' }
                    ].map(r => (
                      <button
                        key={r.k}
                        type="button"
                        onClick={() => setActiveReqCategory(r.k)}
                        style={{
                          background: activeReqCategory === r.k ? '#f3f4f6' : 'transparent',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '0.6rem 0.75rem',
                          fontSize: '0.8125rem',
                          fontWeight: activeReqCategory === r.k ? 600 : 500,
                          color: '#111827',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span>{r.l}</span>
                        {r.check && <span style={{ color: '#A41034', fontWeight: 700 }}>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTabChange?.('portal')}
                  style={{
                    marginTop: '2rem',
                    background: '#ffffff',
                    border: '1px solid #f8c0c8',
                    borderRadius: '8px',
                    padding: '0.65rem 0.85rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#A41034',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span>{isEn ? 'Advising Report' : 'Reporte de Asesoría'}</span>
                  <span>›</span>
                </button>
              </div>

              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 0.35rem 0' }}>
                  {isEn ? 'General Education Requirements' : 'Requisitos de Educación General'}
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: '0 0 1.25rem 0' }}>
                  {isEn
                    ? "For questions about the General Education requirements, please contact your Registrar's Office."
                    : 'Para consultas sobre los requisitos de Educación General, comunícate con la Oficina de Registro.'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {[
                    { title: isEn ? 'Aesthetics and Culture' : 'Estética y Cultura', status: 'search', q: 'COMPSCI' },
                    { title: isEn ? 'Ethics and Civics' : 'Ética y Civismo', status: 'in-progress' },
                    { title: isEn ? 'Histories, Societies, Individuals' : 'Historia, Sociedades e Individuos', status: 'search', q: 'INF' },
                    { title: isEn ? 'Science and Technology in Society' : 'Ciencia y Tecnología en la Sociedad', status: 'satisfied' }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: '8px',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: item.status === 'satisfied' ? '#15803d' : item.status === 'in-progress' ? '#fffbeb' : '#e5e7eb',
                          border: item.status === 'in-progress' ? '1.5px dashed #d97706' : 'none',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.72rem',
                          fontWeight: 700
                        }}>
                          {item.status === 'satisfied' ? '✓' : ''}
                        </span>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>{item.title}</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                            {isEn ? 'General Education Requirements' : 'Requisitos de Educación General'}
                          </div>
                        </div>
                      </div>

                      {item.status === 'search' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(item.q);
                            setByMyRequirements(false);
                          }}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #d1d5db',
                            borderRadius: '9999px',
                            padding: '5px 14px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: '#A41034',
                            cursor: 'pointer'
                          }}
                        >
                          {isEn ? 'Search ›' : 'Buscar ›'}
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                          {item.status === 'satisfied'
                            ? (isEn ? 'Satisfied' : 'Completado')
                            : (isEn ? 'In Progress' : 'En Curso')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Unified Harvard Search Bar */}
        <form onSubmit={handleSearchSubmit} style={{
          background: '#ffffff',
          borderRadius: '8px',
          border: (showAdvanced || isInputFocused) ? '1px solid #A41034' : '1px solid #d1d5db',
          boxShadow: (showAdvanced || isInputFocused) ? '0 0 0 1px #A41034, 0 2px 6px rgba(164,16,52,0.1)' : '0 1px 3px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          height: '56px',
          padding: '6px 8px',
          gap: '0',
          marginBottom: showAdvanced ? '1rem' : '2.5rem',
          transition: 'all 0.2s ease'
        }}>
          <div style={{ padding: '0 12px' }}>
            <select
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              style={{
                border: 'none',
                fontSize: '0.9375rem',
                color: '#374151',
                fontWeight: 500,
                background: 'transparent',
                padding: '6px 20px 6px 4px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="All Schools">{isEn ? 'All Schools' : 'Todas las Escuelas'}</option>
              <option value="FAS">{isEn ? 'Faculty of Arts & Sciences' : 'Facultad de Artes y Ciencias'}</option>
              <option value="HBSM">{isEn ? 'Business School MBA' : 'Escuela de Negocios (MBA)'}</option>
              <option value="HLS">{isEn ? 'Harvard Law School' : 'Escuela de Derecho'}</option>
              <option value="HMS">{isEn ? 'Harvard Medical School' : 'Escuela de Medicina'}</option>
              <option value="HKS">{isEn ? 'Harvard Kennedy School' : 'Escuela de Gobierno Kennedy'}</option>
            </select>
          </div>

          <div style={{ width: '1px', height: '28px', background: '#e5e7eb' }} />

          <div style={{ padding: '0 12px' }}>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              style={{
                border: 'none',
                fontSize: '0.9375rem',
                color: '#374151',
                fontWeight: 500,
                background: 'transparent',
                padding: '6px 20px 6px 4px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="All Terms">{isEn ? 'All Terms' : 'Todos los Periodos'}</option>
              <option value="Fall 2026">{isEn ? 'Fall 2026' : 'Otoño 2026'}</option>
              <option value="Spring 2027">{isEn ? 'Spring 2027' : 'Primavera 2027'}</option>
              <option value="2026-C3">2026-C3</option>
            </select>
          </div>

          <div style={{ width: '1px', height: '28px', background: '#e5e7eb' }} />

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
              placeholder={isEn ? 'Search for courses' : 'Buscar cursos por código, nombre o profesor'}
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

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            paddingRight: '14px'
          }}>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                ✕
              </button>
            ) : (
              <span
                onClick={() => {
                  searchInputRef.current?.focus();
                  searchInputRef.current?.select();
                }}
                title={isEn ? 'Focus Search (Ctrl + /)' : 'Enfocar Búsqueda (Ctrl + /)'}
                style={{
                  fontSize: '0.8125rem',
                  color: '#9ca3af',
                  background: '#f9fafb',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb',
                  fontWeight: 500,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                ctrl + /
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowAdvanced(prev => !prev)}
              title={isEn ? 'Toggle Advanced Search' : 'Búsqueda Avanzada'}
              style={{
                background: showAdvanced ? '#fdf2f4' : 'none',
                border: showAdvanced ? '1px solid #f8c0c8' : 'none',
                borderRadius: '4px',
                color: showAdvanced ? '#A41034' : '#4b5563',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <IconSliders size={20} color={showAdvanced ? '#A41034' : '#4b5563'} />
            </button>
          </div>

          <button
            type="submit"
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
              background: '#A41034',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer'
            }}
          >
            <IconSearch size={18} color="#ffffff" />
            <span>{isEn ? 'Search' : 'Buscar'}</span>
          </button>
        </form>

        {/* Advanced Search Filter Panel */}
        {showAdvanced && (
          <div style={{
            background: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
            padding: '2rem 2.5rem',
            marginBottom: '2.5rem',
            animation: 'menuFadeIn 0.25s ease'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1fr)',
              columnGap: '3rem',
              rowGap: '1.25rem',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Department/Field' : 'Departamento'}
                </label>
                <select
                  value={advDepartment}
                  onChange={e => setAdvDepartment(e.target.value)}
                  style={{
                    flex: 1,
                    height: '38px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    padding: '0 12px',
                    fontSize: '0.875rem',
                    color: advDepartment ? '#111827' : '#6b7280',
                    background: '#ffffff'
                  }}
                >
                  <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                  <option value="Computer Science">{isEn ? 'Computer Science' : 'Ciencias de la Computación'}</option>
                  <option value="Applied Computation">{isEn ? 'Applied Computation' : 'Computación Aplicada'}</option>
                  <option value="Neuroscience">{isEn ? 'Neuroscience' : 'Neurociencia'}</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Day' : 'Días'}
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  {allDaysList.map(d => {
                    const isSel = selectedDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(d)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: isSel ? '1px solid #A41034' : '1px solid #d1d5db',
                          background: isSel ? '#A41034' : '#ffffff',
                          color: isSel ? '#ffffff' : '#374151',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {d}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleSelectAllDays}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#A41034',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginLeft: '8px'
                    }}
                  >
                    {isEn ? 'Select All' : 'Seleccionar Todo'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Subject' : 'Materia'}
                </label>
                <select
                  value={advSubject}
                  onChange={e => setAdvSubject(e.target.value)}
                  style={{
                    flex: 1,
                    height: '38px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    padding: '0 12px',
                    fontSize: '0.875rem',
                    color: advSubject ? '#111827' : '#6b7280',
                    background: '#ffffff'
                  }}
                >
                  <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                  <option value="COMPSCI">COMPSCI - Computer Science</option>
                  <option value="INF">INF - Software Engineering</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Session' : 'Sesión'}
                </label>
                <select
                  value={advSession}
                  onChange={e => setAdvSession(e.target.value)}
                  style={{
                    flex: 1,
                    height: '38px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    padding: '0 12px',
                    fontSize: '0.875rem',
                    color: advSession ? '#111827' : '#6b7280',
                    background: '#ffffff'
                  }}
                >
                  <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                  <option value="Full Term">{isEn ? 'Full Term' : 'Periodo Completo'}</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Instructor' : 'Profesor'}
                </label>
                <input
                  type="text"
                  value={advInstructor}
                  onChange={e => setAdvInstructor(e.target.value)}
                  style={{
                    flex: 1,
                    height: '38px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    padding: '0 12px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <label style={{ width: '150px', fontSize: '0.875rem', color: '#374151', fontWeight: 500, flexShrink: 0 }}>
                  {isEn ? 'Only Offered Courses' : 'Solo Cursos Ofertados'}
                </label>
                <div
                  onClick={() => setOnlyOffered(prev => !prev)}
                  style={{
                    width: '42px',
                    height: '24px',
                    borderRadius: '12px',
                    background: onlyOffered ? '#A41034' : '#d1d5db',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    position: 'absolute',
                    top: '3px',
                    left: onlyOffered ? '21px' : '3px',
                    transition: 'left 0.2s ease'
                  }} />
                </div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid #f3f4f6',
              gap: '12px'
            }}>
              <button
                type="button"
                onClick={handleClearFilters}
                style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}
              >
                ✕ {isEn ? 'Clear' : 'Limpiar'}
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced(false)}
                style={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '4px', padding: '0.5rem 1.25rem', fontSize: '0.875rem', cursor: 'pointer' }}
              >
                {isEn ? 'Close' : 'Cerrar'}
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced(false)}
                className="btn-crimson"
                style={{ background: '#A41034', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '0.5rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}
              >
                {isEn ? 'Search' : 'Buscar'}
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            CASE A: LOGGED IN COURSE SEARCH (No "Non-Harvard Account Form" card, NO emojis!)
           ================================================================= */}
        {user ? (
          <div>
            {/* "Have you considered?" 3-Card Recommendations Block */}
            {!searchQuery && (
              <div style={{
                background: '#f3f4f6',
                borderRadius: '14px',
                border: '1px solid #e5e7eb',
                padding: '1.5rem 1.75rem',
                marginBottom: '2.5rem'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.15rem'
                }}>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                    {isEn ? 'Have you considered?' : '¿Has considerado estos cursos?'}
                  </h2>
                  <span
                    onClick={() => setSearchQuery('COMPSCI')}
                    style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#A41034', cursor: 'pointer' }}
                  >
                    {isEn ? 'More ›' : 'Ver más ›'}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1.25rem'
                }}>
                  {sampleCourses.slice(0, 3).map(rec => (
                    <div
                      key={rec.code}
                      onClick={() => setActiveInfoModal(rec)}
                      style={{
                        background: '#ffffff',
                        borderRadius: '10px',
                        border: '1px solid #e5e7eb',
                        padding: '1.35rem',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '175px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827' }}>
                            {rec.title}
                          </span>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            background: '#f3f4f6',
                            color: '#374151',
                            fontSize: '0.7rem',
                            fontWeight: 600
                          }}>
                            {rec.code}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: '#4b5563', lineHeight: 1.5, margin: 0 }}>
                          {rec.description}
                        </p>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '1rem',
                        fontSize: '0.75rem',
                        color: '#6b7280',
                        fontWeight: 500
                      }}>
                        <span>{rec.instructor}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <IconCalendar size={13} color="#6b7280" />
                          <span>{rec.term}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Authenticated Results Toolbar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
                {filteredCourses.length} {isEn ? 'Courses Found' : 'Cursos Encontrados'}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  display: 'inline-flex',
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  padding: '2px'
                }}>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    style={{
                      background: viewMode === 'list' ? '#ffffff' : 'transparent',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '5px 12px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#111827',
                      cursor: 'pointer',
                      boxShadow: viewMode === 'list' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                    }}
                  >
                    {isEn ? 'List View' : 'Vista de Lista'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('calendar')}
                    style={{
                      background: viewMode === 'calendar' ? '#ffffff' : 'transparent',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '5px 12px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#111827',
                      cursor: 'pointer',
                      boxShadow: viewMode === 'calendar' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                    }}
                  >
                    {isEn ? 'Calendar View' : 'Calendario Semanal'}
                  </button>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    height: '34px',
                    padding: '0 12px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    background: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer'
                  }}
                >
                  <option value="relevance">{isEn ? 'Relevance' : 'Relevancia'}</option>
                  <option value="code">{isEn ? 'Course Code' : 'Código'}</option>
                  <option value="title">{isEn ? 'Course Title' : 'Título'}</option>
                </select>
              </div>
            </div>

            {viewMode === 'list' ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '250px 1fr',
                gap: '1.75rem',
                alignItems: 'start'
              }}>
                {/* Left Facets Sidebar (100% Interactive Expandable Facets) */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                  padding: '1.15rem 1.25rem'
                }}>
                  {(facetTerms.length > 0 ||
                    facetSessions.length > 0 ||
                    facetSchools.length > 0 ||
                    facetDepartments.length > 0 ||
                    facetSubjects.length > 0 ||
                    facetPatterns.length > 0 ||
                    facetLevels.length > 0) && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.65rem', marginBottom: '0.65rem', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280' }}>
                        {isEn ? 'Active Filters' : 'Filtros Activos'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setFacetTerms([]);
                          setFacetSessions([]);
                          setFacetSchools([]);
                          setFacetDepartments([]);
                          setFacetSubjects([]);
                          setFacetPatterns([]);
                          setFacetLevels([]);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: '#A41034',
                          cursor: 'pointer'
                        }}
                      >
                        {isEn ? 'Reset All' : 'Limpiar'}
                      </button>
                    </div>
                  )}

                  {[
                    {
                      key: 'term',
                      label: isEn ? 'Term' : 'Periodo',
                      selected: facetTerms,
                      setter: setFacetTerms,
                      options: [
                        { val: 'Fall', label: isEn ? 'Fall' : 'Otoño', count: 5 },
                        { val: 'Spring', label: isEn ? 'Spring' : 'Primavera', count: 1 }
                      ]
                    },
                    {
                      key: 'session',
                      label: isEn ? 'Session' : 'Sesión',
                      selected: facetSessions,
                      setter: setFacetSessions,
                      options: [
                        { val: 'Full Term', label: isEn ? 'Full Term' : 'Periodo Completo', count: 6 }
                      ]
                    },
                    {
                      key: 'school',
                      label: isEn ? 'School' : 'Escuela',
                      selected: facetSchools,
                      setter: setFacetSchools,
                      options: [
                        { val: 'FAS', label: 'FAS (Arts & Sciences)', count: 5 },
                        { val: 'HMS', label: 'HMS (Medical School)', count: 1 }
                      ]
                    },
                    {
                      key: 'department',
                      label: isEn ? 'Department/Field' : 'Departamento',
                      selected: facetDepartments,
                      setter: setFacetDepartments,
                      options: [
                        { val: 'Computer Science', label: isEn ? 'Computer Science' : 'Ciencias de la Computación', count: 4 },
                        { val: 'Engineering Sciences', label: isEn ? 'Engineering Sciences' : 'Ciencias de la Ingeniería', count: 1 },
                        { val: 'Neurobiology', label: isEn ? 'Neurobiology' : 'Neurobiología', count: 1 }
                      ]
                    },
                    {
                      key: 'subject',
                      label: isEn ? 'Subject' : 'Materia',
                      selected: facetSubjects,
                      setter: setFacetSubjects,
                      options: [
                        { val: 'Computer Science', label: isEn ? 'Computer Science' : 'Computación', count: 2 },
                        { val: 'Software Engineering', label: isEn ? 'Software Engineering' : 'Ing. de Software', count: 2 },
                        { val: 'Artificial Intelligence', label: isEn ? 'Artificial Intelligence' : 'Inteligencia Artificial', count: 1 },
                        { val: 'Neuroscience', label: isEn ? 'Neuroscience' : 'Neurociencia', count: 1 }
                      ]
                    },
                    {
                      key: 'pattern',
                      label: isEn ? 'Meeting Pattern' : 'Días de Clase',
                      selected: facetPatterns,
                      setter: setFacetPatterns,
                      options: [
                        { val: 'M/W', label: isEn ? 'Mon / Wed (M/W)' : 'Lun / Mié (M/W)', count: 2 },
                        { val: 'T/TH', label: isEn ? 'Tue / Thu (T/TH)' : 'Mar / Jue (T/TH)', count: 3 },
                        { val: 'M/W/F', label: isEn ? 'Mon / Wed / Fri' : 'Lun / Mié / Vie', count: 1 }
                      ]
                    },
                    {
                      key: 'level',
                      label: isEn ? 'Course Level' : 'Nivel del Curso',
                      selected: facetLevels,
                      setter: setFacetLevels,
                      options: [
                        { val: 'Introductory', label: isEn ? 'Introductory' : 'Introductorio', count: 1 },
                        { val: 'Intermediate (100-200)', label: isEn ? 'Undergraduate / Int.' : 'Grado (100-200)', count: 3 },
                        { val: 'Graduate (500+)', label: isEn ? 'Graduate (500+)' : 'Posgrado (500+)', count: 2 }
                      ]
                    }
                  ].map((facet, idx, arr) => {
                    const isOpen = openFacets[facet.key];
                    return (
                      <div
                        key={facet.key}
                        style={{
                          padding: '0.7rem 0',
                          borderBottom: idx < arr.length - 1 ? '1px solid #f3f4f6' : 'none'
                        }}
                      >
                        <div
                          onClick={() => toggleFacetOpen(facet.key)}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.825rem',
                            fontWeight: 700,
                            color: '#111827',
                            cursor: 'pointer',
                            userSelect: 'none'
                          }}
                        >
                          <span>
                            {facet.label}{' '}
                            <span style={{
                              fontSize: '0.7rem',
                              background: facet.selected.length > 0 ? '#fdf2f4' : '#f3f4f6',
                              color: facet.selected.length > 0 ? '#A41034' : '#4b5563',
                              padding: '1px 6px',
                              borderRadius: '4px',
                              marginLeft: '4px'
                            }}>
                              {facet.options.length}
                            </span>
                          </span>
                          <span style={{ color: '#6b7280', fontSize: '0.78rem' }}>
                            {isOpen ? '⌃' : '⌄'}
                          </span>
                        </div>

                        {isOpen && (
                          <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            marginTop: '0.65rem',
                            fontSize: '0.8rem',
                            color: '#374151'
                          }}>
                            {facet.options.map(opt => {
                              const checked = facet.selected.includes(opt.val);
                              return (
                                <label
                                  key={opt.val}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    gap: '6px'
                                  }}
                                >
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleFacetValue(facet.setter, opt.val)}
                                      style={{ accentColor: '#A41034', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontWeight: checked ? 600 : 400, color: checked ? '#111827' : '#374151' }}>
                                      {opt.label}
                                    </span>
                                  </span>
                                  <span style={{
                                    fontSize: '0.7rem',
                                    color: '#6b7280',
                                    background: '#f3f4f6',
                                    padding: '1px 6px',
                                    borderRadius: '4px'
                                  }}>
                                    {opt.count}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right Course Cards List (Zero Emojis — Pure Outline SVGs) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredCourses.map(course => {
                    const inCart = cartItems.includes(course.code);
                    const isSaved = savedItems.includes(course.code);
                    const isEnrolled = Array.isArray(enrolledCourses) && enrolledCourses.some(e => e.code === course.code);
                    const isGradesExpanded = expandedGradeCode === course.code;
                    const g = getCourseLiveGrades(course.code);
                    const totalScore = Number((g.p1 + g.p2 + g.final).toFixed(1));
                    const letter = totalScore >= 93 ? 'A' : totalScore >= 90 ? 'A-' : totalScore >= 87 ? 'B+' : totalScore >= 83 ? 'B' : 'B-';

                    return (
                      <div
                        key={course.code}
                        style={{
                          background: '#ffffff',
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                          padding: '1.5rem 1.75rem',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                        }}
                      >
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 240px',
                          gap: '2rem'
                        }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                              <h3
                                onClick={() => {
                                  if (isEnrolled) {
                                    setExpandedGradeCode(isGradesExpanded ? null : course.code);
                                  } else {
                                    setActiveInfoModal(course);
                                  }
                                }}
                                style={{
                                  fontSize: '1.125rem',
                                  fontWeight: 700,
                                  color: '#111827',
                                  margin: 0,
                                  cursor: 'pointer'
                                }}
                              >
                                {course.title}
                              </h3>
                              <span style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                background: '#f3f4f6',
                                color: '#374151',
                                fontSize: '0.75rem',
                                fontWeight: 600
                              }}>
                                {course.code}
                              </span>

                              {isEnrolled && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedGradeCode(isGradesExpanded ? null : course.code)}
                                  style={{
                                    padding: '2px 9px',
                                    borderRadius: '4px',
                                    background: '#fdf2f4',
                                    border: '1px solid #fbcfe8',
                                    color: '#A41034',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                >
                                  {isGradesExpanded
                                    ? (isEn ? 'Hide Current Grades ⌃' : 'Ocultar Calificaciones ⌃')
                                    : (isEn ? 'Enrolled · View Current Grades ⌄' : 'En Curso · Ver Calificaciones ⌄')}
                                </button>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#4b5563', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
                              <span style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                background: '#fdf2f4',
                                color: '#A41034',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                {course.initials}
                              </span>
                              <span style={{ fontWeight: 500, color: '#111827' }}>{course.instructor}</span>
                              <span>·</span>
                              <span>Harvard ({course.school})</span>
                              <span>·</span>
                              <span>{course.department}</span>
                            </div>

                            <p style={{ fontSize: '0.875rem', color: '#374151', lineHeight: 1.6, margin: '0 0 1rem 0' }}>
                              {course.description}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                              <button
                                type="button"
                                onClick={() => setActiveInfoModal(course)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  color: '#A41034',
                                  fontSize: '0.8125rem',
                                  fontWeight: 600,
                                  cursor: 'pointer'
                                }}
                              >
                                {isEn ? 'More Details ›' : 'Más Detalles ›'}
                              </button>

                              {isEnrolled && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedGradeCode(isGradesExpanded ? null : course.code)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    color: '#111827',
                                    fontSize: '0.8125rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                  }}
                                >
                                  {isEn
                                    ? `Current Score: ${totalScore}/100 (${letter})`
                                    : `Calificación Actual: ${totalScore}/100 (${letter})`}
                                </button>
                              )}
                            </div>
                          </div>

                          <div style={{
                            borderLeft: '1px solid #f3f4f6',
                            paddingLeft: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.6rem',
                            fontSize: '0.8125rem',
                            color: '#374151'
                          }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              <div>{course.term} · {course.session}</div>

                              {/* Day Circles Row */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0' }}>
                                {allDaysList.map(d => {
                                  const activeDay = course.days?.includes(d);
                                  return (
                                    <span
                                      key={d}
                                      style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        border: activeDay ? '1.5px solid #111827' : 'none',
                                        color: activeDay ? '#111827' : '#9ca3af',
                                        fontWeight: activeDay ? 700 : 400,
                                        fontSize: '0.68rem',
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

                              <div>{course.time}</div>
                              <div style={{ color: '#6b7280' }}>{course.location}</div>
                            </div>

                            {/* Action Buttons without emojis */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '0.5rem' }}>
                              {isEnrolled ? (
                                <button
                                  type="button"
                                  onClick={() => setExpandedGradeCode(isGradesExpanded ? null : course.code)}
                                  style={{
                                    flex: 1,
                                    background: '#f3f4f6',
                                    color: '#111827',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    padding: '0.55rem 0.75rem',
                                    fontSize: '0.78rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    textAlign: 'center'
                                  }}
                                >
                                  {isEn ? 'Enrolled (View Grades)' : 'Inscrita (Ver Notas)'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleToggleCart(course.code)}
                                  style={{
                                    flex: 1,
                                    background: inCart ? '#9e7b80' : '#8c1d2b',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    padding: '0.55rem 0.75rem',
                                    fontSize: '0.78rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    textAlign: 'center'
                                  }}
                                >
                                  {inCart
                                    ? (isEn ? 'In Crimson Cart' : 'En el Carrito')
                                    : (isEn ? 'Add to Crimson Cart' : 'Añadir al Carrito')}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleToggleSave(course.code)}
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '6px',
                                  border: '1px solid #d1d5db',
                                  background: '#ffffff',
                                  color: isSaved ? '#A41034' : '#4b5563',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                {isSaved ? '♥' : '♡'}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expandable In-Progress Grade Breakdown inside Course Search Card */}
                        {isEnrolled && isGradesExpanded && (
                          <div style={{
                            marginTop: '1.25rem',
                            paddingTop: '1.15rem',
                            borderTop: '1px solid #e5e7eb',
                            animation: 'menuFadeIn 0.2s ease'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#111827' }}>
                                {isEn
                                  ? `In-Progress Grade Breakdown — ${course.code} (${course.instructor})`
                                  : `Calificaciones en Curso — ${course.code} (${course.instructor})`}
                              </div>
                              <button
                                type="button"
                                onClick={() => onTabChange?.('academic')}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#A41034',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: 'pointer'
                                }}
                              >
                                {isEn ? 'Open Full Grade History ›' : 'Ver Historial de Notas Completo ›'}
                              </button>
                            </div>

                            <div style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(5, 1fr)',
                              gap: '0.75rem',
                              background: '#f9fafb',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              padding: '0.85rem 1rem',
                              fontSize: '0.8rem'
                            }}>
                              <div>
                                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginBottom: '2px' }}>
                                  {isEn ? 'Partial 1 (30%)' : 'Parcial 1 (30%)'}
                                </div>
                                <strong style={{ color: '#111827', fontSize: '0.95rem' }}>{g.p1} / 30</strong>
                              </div>
                              <div>
                                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginBottom: '2px' }}>
                                  {isEn ? 'Partial 2 (30%)' : 'Parcial 2 (30%)'}
                                </div>
                                <strong style={{ color: '#111827', fontSize: '0.95rem' }}>{g.p2} / 30</strong>
                              </div>
                              <div>
                                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginBottom: '2px' }}>
                                  {isEn ? 'Projects & Final (40%)' : 'Proyectos y Final (40%)'}
                                </div>
                                <strong style={{ color: '#111827', fontSize: '0.95rem' }}>{g.final} / 40</strong>
                              </div>
                              <div>
                                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginBottom: '2px' }}>
                                  {isEn ? 'Attendance' : 'Asistencia'}
                                </div>
                                <strong style={{ color: '#111827', fontSize: '0.95rem' }}>{g.attendance}%</strong>
                              </div>
                              <div>
                                <div style={{ color: '#6b7280', fontSize: '0.72rem', marginBottom: '2px' }}>
                                  {isEn ? 'Current Total' : 'Total Acumulado'}
                                </div>
                                <strong style={{ color: '#A41034', fontSize: '0.95rem' }}>{totalScore} ({letter})</strong>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Weekly Calendar Schedule View */
              <div style={{
                display: 'grid',
                gridTemplateColumns: '320px 1fr',
                gap: '1.5rem',
                alignItems: 'start'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {filteredCourses.map(course => {
                    const inCart = cartItems.includes(course.code);
                    return (
                      <div
                        key={course.code}
                        style={{
                          background: '#ffffff',
                          borderRadius: '10px',
                          border: '1px solid #e5e7eb',
                          padding: '1.15rem'
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#6b7280', marginBottom: '2px' }}>
                          {course.code}
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
                          {course.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '8px' }}>
                          {course.instructor} · {course.time}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleCart(course.code)}
                          style={{
                            width: '100%',
                            background: inCart ? '#9e7b80' : '#8c1d2b',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.45rem',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {inCart ? (isEn ? 'In Crimson Cart' : 'En el Carrito') : (isEn ? 'Add to Crimson Cart' : 'Añadir al Carrito')}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '70px repeat(7, 1fr)',
                    borderBottom: '1px solid #e5e7eb',
                    background: '#f9fafb',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#4b5563',
                    textAlign: 'center'
                  }}>
                    <div style={{ padding: '0.75rem 0' }} />
                    {(isEn
                      ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
                      : ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']
                    ).map((day, idx) => (
                      <div
                        key={day}
                        style={{
                          padding: '0.75rem 0',
                          borderBottom: idx < 5 ? '2px solid #A41034' : 'none',
                          color: idx < 5 ? '#111827' : '#9ca3af'
                        }}
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM'].map((hour) => (
                    <div
                      key={hour}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '70px repeat(7, 1fr)',
                        minHeight: '68px',
                        borderBottom: '1px solid #f3f4f6'
                      }}
                    >
                      <div style={{
                        fontSize: '0.7rem',
                        color: '#9ca3af',
                        padding: '6px 8px',
                        textAlign: 'right',
                        borderRight: '1px solid #f3f4f6'
                      }}>
                        {hour}
                      </div>
                      {[0, 1, 2, 3, 4, 5, 6].map(colIdx => {
                        const showInf510 = hour === '9:00 AM' && (colIdx === 0 || colIdx === 2);
                        const showInf520 = hour === '10:00 AM' && (colIdx === 1 || colIdx === 3);
                        return (
                          <div
                            key={colIdx}
                            style={{
                              borderRight: '1px solid #f9fafb',
                              padding: '4px',
                              position: 'relative'
                            }}
                          >
                            {showInf510 && (
                              <div style={{
                                background: '#eff6ff',
                                borderLeft: '3px solid #2563eb',
                                borderRadius: '4px',
                                padding: '4px 6px',
                                fontSize: '0.68rem',
                                color: '#1e3a8a',
                                lineHeight: 1.3
                              }}>
                                <div style={{ fontWeight: 700 }}>INF 510</div>
                                <div>{isEn ? 'Software Eng. II' : 'Ing. Software II'}</div>
                                <div>9:00 - 10:15 AM</div>
                              </div>
                            )}
                            {showInf520 && (
                              <div style={{
                                background: '#fdf2f4',
                                borderLeft: '3px solid #A41034',
                                borderRadius: '4px',
                                padding: '4px 6px',
                                fontSize: '0.68rem',
                                color: '#881337',
                                lineHeight: 1.3
                              }}>
                                <div style={{ fontWeight: 700 }}>INF 520</div>
                                <div>{isEn ? 'Microservices' : 'Microservicios'}</div>
                                <div>9:45 - 11:45 AM</div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* =================================================================
              CASE B: UNAUTHENTICATED PUBLIC VIEW (3 Cards + 9 Schools)
             ================================================================= */
          <div>
            {searchQuery && (
              <div style={{
                background: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '1.5rem',
                marginBottom: '2.5rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#111827' }}>
                    {isEn
                      ? `Results for "${searchQuery}" (${filteredCourses.length} courses)`
                      : `Resultados para "${searchQuery}" (${filteredCourses.length} cursos)`}
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ background: 'none', border: 'none', fontSize: '0.8125rem', color: '#A51C30', cursor: 'pointer', fontWeight: 600 }}
                  >
                    {isEn ? 'Clear' : 'Limpiar'}
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {filteredCourses.map(c => (
                    <div
                      key={c.code}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        background: '#f9fafb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 700, color: '#A51C30', fontSize: '0.9375rem' }}>{c.code}</span>
                          <span style={{ color: '#111827', fontWeight: 600, fontSize: '0.9375rem' }}>{c.title}</span>
                          <span style={{ fontSize: '0.75rem', background: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '4px' }}>
                            {c.term}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                          {isEn ? 'Instructor:' : 'Profesor:'} {c.instructor} · {isEn ? 'Location:' : 'Ubicación:'} {c.location} · {c.credits} {isEn ? 'Credits' : 'Créditos'}
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveInfoModal(c)}
                        className="btn-white"
                        style={{ padding: '6px 14px', fontSize: '0.8125rem', borderRadius: '4px' }}
                      >
                        {isEn ? 'View Details' : 'Ver Detalles'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top 3 Public Service Cards (ONLY shown when NOT logged in) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1.5rem',
              marginBottom: '3.5rem'
            }}>
              <div
                onClick={() => onOpenRegistration()}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '2.25rem 2rem',
                  minHeight: '195px',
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                    <IconEyeOff size={28} color="#A51C30" />
                    <IconChevronRight size={18} color="#9ca3af" />
                  </div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
                    {isEn ? 'Non-Harvard Account Form' : 'Formulario para Cuentas Externas'}
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: 0, lineHeight: 1.5 }}>
                    {isEn
                      ? 'For Tufts (Fletcher and Friedman students) / Brown / MGH students.'
                      : 'Para estudiantes invitados de Tufts (Fletcher y Friedman) / Brown / MGH.'}
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveInfoModal({
                  title: isEn ? 'Credit Conversion Table' : 'Tabla de Conversión de Créditos',
                  body: isEn
                    ? 'Select your home Harvard school to see existing credit conversions for courses taken at peer institutions including MIT and Tufts.'
                    : 'Selecciona tu escuela de origen para consultar las equivalencias de créditos de asignaturas cursadas en otras facultades e instituciones asociadas.'
                })}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '2.25rem 2rem',
                  minHeight: '195px',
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                    <IconTransfer size={28} color="#A51C30" />
                    <IconChevronRight size={18} color="#9ca3af" />
                  </div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
                    {isEn ? 'Credit Conversion' : 'Conversión de Créditos'}
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: 0, lineHeight: 1.5 }}>
                    {isEn
                      ? 'Select your home school to see the existing credit conversions for courses taken at other schools.'
                      : 'Selecciona tu escuela base para consultar las conversiones de créditos para cursos tomados en otras escuelas.'}
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveInfoModal({
                  title: isEn ? 'Academic Calendar & Registration Dates' : 'Calendario Académico y Fechas de Inscripción',
                  body: isEn
                    ? 'Registration for Fall 2026 opens August 24, 2026. Cross-registration deadline is September 11, 2026. Course withdrawal deadline is November 27, 2026.'
                    : 'Las inscripciones para Otoño 2026 inician el 24 de agosto de 2026. La fecha límite de registro cruzado es el 11 de septiembre y el retiro de materias vence el 27 de noviembre de 2026.'
                })}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  padding: '2.25rem 2rem',
                  minHeight: '195px',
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                    <IconCalendar size={28} color="#A51C30" />
                    <IconChevronRight size={18} color="#9ca3af" />
                  </div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
                    {isEn ? 'Registration Dates' : 'Fechas de Inscripción'}
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: 0, lineHeight: 1.5 }}>
                    {isEn
                      ? 'Select a school to see the Registration dates for each term.'
                      : 'Selecciona una escuela para consultar las fechas de inscripción de cada periodo.'}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '3rem' }} />

            <div>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: '#111827',
                marginBottom: '1.75rem',
                letterSpacing: '-0.02em'
              }}>
                {isEn ? 'Browse Courses' : 'Explorar Cursos por Escuela'}
              </h2>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1.25rem'
              }}>
                {schools.map(school => (
                  <div
                    key={school.code}
                    onClick={() => {
                      setSelectedSchool(school.code);
                      onSelectSchool?.(school);
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e5e7eb',
                      padding: '1.25rem 1.5rem',
                      minHeight: '100px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease-in-out',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#c7d2fe';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.03)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <SchoolShield schoolCode={school.code} size={56} />
                      <div>
                        <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#111827', margin: '0 0 0.2rem 0' }}>
                          {school.name}
                        </h3>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {school.code}
                        </div>
                      </div>
                    </div>
                    <IconChevronRight size={18} color="#9ca3af" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info Modal for Cards / Courses */}
      {activeInfoModal && (
        <div
          onClick={() => setActiveInfoModal(null)}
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
            onClick={e => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              maxWidth: '540px',
              width: '100%',
              padding: '2rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', marginBottom: '1rem' }}>
              {activeInfoModal.code ? `${activeInfoModal.code} — ${activeInfoModal.title}` : activeInfoModal.title}
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {activeInfoModal.body || (isEn
                ? `${activeInfoModal.description || ''} Instructor: ${activeInfoModal.instructor}. Location: ${activeInfoModal.location}. (${activeInfoModal.credits} Credits).`
                : `${activeInfoModal.description || ''} Profesor: ${activeInfoModal.instructor}. Ubicación: ${activeInfoModal.location}. (${activeInfoModal.credits} Créditos).`)}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                onClick={() => setActiveInfoModal(null)}
                className="btn-crimson"
                style={{ padding: '0.5rem 1.25rem', borderRadius: '4px', border: 'none', color: '#fff', cursor: 'pointer' }}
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
