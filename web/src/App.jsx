import React, { useState, useEffect, useRef } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { TopNavbar } from './components/TopNavbar';
import { CourseCatalog } from './components/CourseCatalog';
import { SignInPage } from './components/SignInPage';
import { SignUpPage } from './components/SignUpPage';
import { SiteFooter } from './components/SiteFooter';
import { LandingPage } from './components/LandingPage';
import { FlyoutMenu } from './components/FlyoutMenu';
import { ProbusSignInPopup } from './components/ProbusSignInPopup';

const MASTER_CATALOG = [
  {
    code: 'CS 50',
    titleEn: 'Introduction to Computer Science',
    titleEs: 'Introducción a las Ciencias de la Computación',
    school: 'FAS',
    termEn: 'Fall',
    termEs: 'Otoño',
    instructor: 'David J. Malan',
    initials: 'DM',
    capacity: 150,
    credits: '4.0',
    days: ['M', 'W'],
    time: '10:30am - 11:45am',
    location: 'Sanders Theatre'
  },
  {
    code: 'INF 510',
    titleEn: 'Software Engineering II',
    titleEs: 'Ingeniería de Software II',
    school: 'FAS',
    termEn: 'Spring',
    termEs: 'Primavera',
    instructor: 'David J. Malan',
    initials: 'DM',
    capacity: 45,
    credits: '4.0',
    days: ['M', 'W'],
    time: '9:00am - 10:15am',
    location: 'A-101 · Edificio A'
  },
  {
    code: 'INF 520',
    titleEn: 'Microservices Architecture & Distributed Systems',
    titleEs: 'Arquitectura de Microservicios',
    school: 'FAS',
    termEn: 'Spring',
    termEs: 'Primavera',
    instructor: 'James Waldo',
    initials: 'JW',
    capacity: 40,
    credits: '4.0',
    days: ['T', 'TH'],
    time: '9:45am - 11:45am',
    location: 'B-105 · Edificio B'
  },
  {
    code: 'COMPSCI 124',
    titleEn: 'Data Structures and Algorithms',
    titleEs: 'Estructuras de Datos y Algoritmos',
    school: 'FAS',
    termEn: 'Spring',
    termEs: 'Primavera',
    instructor: 'Michael Mitzenmacher',
    initials: 'MM',
    capacity: 60,
    credits: '4.0',
    days: ['M', 'W', 'F'],
    time: '11:00am - 12:15pm',
    location: 'A-202 · Edificio A'
  },
  {
    code: 'COMPSCI 181',
    titleEn: 'Machine Learning & Artificial Intelligence',
    titleEs: 'Aprendizaje Automático e Inteligencia Artificial',
    school: 'FAS',
    termEn: 'Spring',
    termEs: 'Primavera',
    instructor: 'Alexander Rush',
    initials: 'AR',
    capacity: 75,
    credits: '4.0',
    days: ['T', 'TH'],
    time: '1:30pm - 2:45pm',
    location: 'Northwest B103'
  },
  {
    code: 'NEUROBIO 215',
    titleEn: 'The Discipline of Neurobiology',
    titleEs: 'La Disciplina de la Neurobiología',
    school: 'HMS',
    termEn: 'Spring',
    termEs: 'Primavera',
    instructor: 'Michael Greenberg',
    initials: 'MG',
    capacity: 90,
    credits: '4.0',
    days: ['T', 'TH'],
    time: '12:00pm - 2:45pm',
    location: 'Goldenson 122'
  }
];

const DEFAULT_ENROLLED = [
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
];

const mapProbusMateriasToEnrolled = (materiasArray) => {
  if (!Array.isArray(materiasArray) || materiasArray.length === 0) {
    return [];
  }

  return materiasArray.map((m, idx) => {
    const prof = m.profesor || m.profesorNombre || m.instructor || 'Docente Asignado';
    const parts = prof.trim().split(/\s+/);
    const initials = `${parts[0]?.[0] || 'D'}${parts[parts.length - 1]?.[0] || 'A'}`.toUpperCase();
    const p1 = typeof m.p1 === 'number' ? m.p1 : 0;
    const p2 = typeof m.p2 === 'number' ? m.p2 : 0;
    const pa = typeof m.pa === 'number' ? m.pa : 0;
    const as = typeof m.as === 'number' ? m.as : 0;
    const fin = typeof m.final === 'number' ? m.final : (p1 + p2 + pa + as);
    return {
      id: `probus-enr-${idx}-${Date.now()}`,
      code: m.codigo || m.asigCodigo || m.code || `MAT-${idx + 1}`,
      title: m.nombre || m.asignatura || m.asigDescripcion || m.title || 'Asignatura Probus',
      section: String(m.seccion || m.seccionId || '01'),
      component: m.seccion ? `Sec. ${m.seccion}` : (m.modalidad || 'REGULAR'),
      instructor: prof,
      initials,
      school: 'Probus Academy',
      facility: m.aula || m.facility || 'Por asignar',
      session: m.periodo ? `${m.modalidad || 'REGULAR'} (${m.periodo})` : (m.modalidad || 'REGULAR'),
      dates: m.fechas || 'Período Activo',
      days: Array.isArray(m.dias) && m.dias.length > 0 ? m.dias : ['M'],
      time: m.horario || m.time || 'Horario por confirmar',
      enrolledCount: `${m.literal || 'SEL'} · Activo`,
      gradingBasis: 'P1(20) · P2(20) · PA(30) · AS(30)',
      credits: String(m.creditos || m.cr || '3.0'),
      syllabusUrl: m.syllabusUrl || null,
      p1,
      p2,
      pa,
      as,
      final: fin,
      literal: m.literal || 'SEL',
      fromProbus: true,
      discussion: null
    };
  });
};

// Map view names to browser URLs
const viewToPath = (view) => {
  switch (view) {
    case 'home': return '/';
    case 'courses': return '/courses';
    case 'login': return '/login';
    case 'registration': return '/new-user-registration';
    default: return '/';
  }
};

// Map URL path or hash back to view name
const pathToView = (pathname, hash, search = '') => {
  const combined = (pathname + ' ' + hash + ' ' + search).toLowerCase();
  if (combined.includes('probus-auth')) return 'probus-popup';
  if (combined.includes('registration')) return 'registration';
  if (combined.includes('login')) return 'login';
  if (
    combined.includes('dashboard') ||
    combined.includes('synced=true') ||
    combined.includes('courses') ||
    combined.includes('my-harvard')
  ) {
    return 'courses';
  }
  return 'home';
};

const getSavedAvatar = (matricula) => {
  try {
    return localStorage.getItem(`harvard_avatar_${matricula}`) || localStorage.getItem('harvard_avatar_default') || null;
  } catch {
    return null;
  }
};

export default function App() {
  // Authentication state
  const [user, setUser] = useState(null);

  // Shared Crimson Cart, Saved Courses, Enrolled Courses, and Search Query
  const [cartItems, setCartItems] = useState(['COMPSCI 124', 'NEUROBIO 215']);
  const [savedItems, setSavedItems] = useState(['COMPSCI 181']);
  const [enrolledCourses, setEnrolledCourses] = useState(DEFAULT_ENROLLED);
  const [initialSearchQuery, setInitialSearchQuery] = useState('');

  // Active view: 'home' | 'courses' | 'login' | 'registration'
  const [currentView, setCurrentView] = useState(() => {
    return pathToView(window.location.pathname, window.location.hash, window.location.search);
  });

  // Active sub-tab inside my.Harvard: 'courses' | 'portal' | 'locator' | 'assistant' | 'academic'
  const [currentSubTab, setCurrentSubTab] = useState(() => {
    const check = (window.location.pathname + ' ' + window.location.search).toLowerCase();
    return check.includes('dashboard') || check.includes('synced=true') ? 'portal' : 'courses';
  });

  // Flyout menu state
  const [menuOpen, setMenuOpen] = useState(false);
  const [inlineProbusModalOpen, setInlineProbusModalOpen] = useState(false);
  const probusPopupRef = useRef(null);

  // Helper to apply Probus synchronized data dynamically for ANY authenticated student
  const applyProbusSyncData = (data) => {
    if (probusPopupRef.current && !probusPopupRef.current.closed) {
      try {
        probusPopupRef.current.close();
      } catch {
        // ignore cross-origin close warning
      }
    }

    if (!data || !data.perfil) return;
    const rawPerfil = data.perfil;
    let nombres = rawPerfil.nombres || '';
    let apellidos = rawPerfil.apellidos || '';
    if (!nombres && rawPerfil.nombreCompleto) {
      const parts = rawPerfil.nombreCompleto.trim().split(/\s+/);
      nombres = parts.length >= 4 ? parts.slice(0, 2).join(' ') : (parts[0] || rawPerfil.matricula || '');
      apellidos = parts.length >= 4 ? parts.slice(2).join(' ') : parts.slice(1).join(' ');
    }
    const perfil = {
      ...rawPerfil,
      nombres: nombres || rawPerfil.matricula || 'Estudiante',
      apellidos
    };

    const isSantiago = (perfil.recintoNombre || perfil.recinto || '').toLowerCase().includes('santiago') || perfil.recintoId === 2;
    const savedAvatar = getSavedAvatar(perfil.matricula);
    const syncedUser = {
      ...perfil,
      role: 'student',
      recintoId: isSantiago ? 2 : 1,
      recintoNombre: isSantiago ? 'Recinto Santiago' : (perfil.recintoNombre || perfil.recinto || 'Distrito Nacional'),
      syncedFromProbus: true,
      notificaciones: data?.notificaciones || null,
      avatarUrl: savedAvatar || perfil.avatarUrl || null
    };

    try {
      sessionStorage.setItem('harvard_probus_session', JSON.stringify(data));
    } catch {
      // ignore
    }

    setEnrolledCourses(mapProbusMateriasToEnrolled(data?.materias));
    setUser(syncedUser);
    setInlineProbusModalOpen(false);
    window.history.pushState({ view: 'courses', subTab: 'portal' }, '', '/dashboard?synced=true');
    setCurrentView('courses');
    setCurrentSubTab('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open REAL https://academy.icda.edu.do/login?fromPortal=true popup window + notify extension
  const handleOpenProbusPopup = () => {
    try {
      window.postMessage({ type: 'PROBUS_LOGIN_STARTED' }, '*');
    } catch {
      // ignore
    }

    const width = 520;
    const height = 680;
    const left = window.screenX + Math.max(0, Math.round((window.outerWidth - width) / 2));
    const top = window.screenY + Math.max(0, Math.round((window.outerHeight - height) / 2));

    try {
      const popup = window.open(
        'https://academy.icda.edu.do/login?fromPortal=true',
        'ProbusRealLoginWindow',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no,toolbar=no,menubar=no`
      );
      probusPopupRef.current = popup;
      if (popup) {
        popup.focus();
      }
    } catch {
      // ignore popup blocker error
    }

    // Open the parent window live verification & auto-close monitor
    setInlineProbusModalOpen(true);
  };

  // Listen for completion message from the Probus popup window (postMessage & localStorage event)
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.type === 'PROBUS_SYNC_SUCCESS') {
        applyProbusSyncData(event.data.data);
      }
    };

    const handleStorage = (event) => {
      if (event.key === 'harvard_probus_sync_event' && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed?.data) {
            applyProbusSyncData(parsed.data);
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Automatic reload of student data, schedule, geolocation classrooms, and AI context on /dashboard?synced=true
  useEffect(() => {
    const pathname = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const isSyncedCallback = params.get('synced') === 'true' || pathname.includes('dashboard');

    if (!isSyncedCallback) return;

    const loadProbusSyncSnapshot = async () => {
      let data = null;
      const endpoints = [
        'http://localhost:8080/api/probus/sync/latest',
        'http://localhost:8082/api/probus/sync/latest'
      ];

      for (const url of endpoints) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            data = await res.json();
            break;
          }
        } catch {
          // try next endpoint
        }
      }

      if (!data || !data.synced || !data.perfil) {
        try {
          const cached = sessionStorage.getItem('harvard_probus_session');
          if (cached) {
            data = JSON.parse(cached);
          }
        } catch {
          // ignore
        }
      }

      if (!data || !data.perfil) {
        // Ningún estudiante se ha sincronizado todavía -> redirigir a /login para iniciar sesión con Probus
        setCurrentView('login');
        return;
      }

      const perfil = data.perfil;
      const savedAvatar = getSavedAvatar(perfil.matricula);
      const syncedUser = {
        ...perfil,
        role: 'student',
        syncedFromProbus: true,
        avatarUrl: savedAvatar || perfil.avatarUrl || null
      };

      setEnrolledCourses(mapProbusMateriasToEnrolled(data?.materias));
      setUser(syncedUser);
      setCurrentView('courses');
      setCurrentSubTab('portal');
    };

    loadProbusSyncSnapshot();
  }, []);

  // Dynamically update Browser Tab Title and Favicon based on active view (harvard.edu vs my.harvard)
  useEffect(() => {
    const isHomepage = currentView === 'home';
    document.title = isHomepage ? 'Harvard University' : 'my.harvard';

    const faviconHref = isHomepage
      ? '/harvard_assets/veritas_shield.svg'
      : '/harvard_assets/portal/myh_shield.d4999c2dd7f4.svg';

    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/svg+xml';
    link.href = faviconHref;
  }, [currentView]);

  // Synchronize browser history and support native Back / Forward buttons
  useEffect(() => {
    const initialView = pathToView(window.location.pathname, window.location.hash, window.location.search);
    const isDashboardSync = (window.location.pathname + ' ' + window.location.search).toLowerCase().includes('synced=true') ||
      window.location.pathname.toLowerCase().includes('dashboard');

    if (!window.history.state && !isDashboardSync) {
      window.history.replaceState({ view: initialView, subTab: 'courses' }, '', viewToPath(initialView));
    }

    const handleLocationChange = (event) => {
      const targetView = event.state?.view || pathToView(window.location.pathname, window.location.hash, window.location.search);
      const targetSubTab = event.state?.subTab || 'courses';
      setCurrentView(targetView);
      setCurrentSubTab(targetSubTab);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Safe navigation function that pushes browser history (and optional search query)
  const navigateTo = (newView, subTab = 'courses', searchQueryFromHome = '') => {
    if (typeof searchQueryFromHome === 'string') {
      setInitialSearchQuery(searchQueryFromHome);
    }
    const resolvedSubTab = user ? (subTab || 'courses') : 'courses';
    setCurrentSubTab(resolvedSubTab);

    if (newView === currentView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const path = viewToPath(newView);
    window.history.pushState({ view: newView, subTab: resolvedSubTab }, '', path);
    setCurrentView(newView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle course in Crimson Cart
  const handleToggleCart = (code) => {
    setCartItems(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  // Toggle course in Saved Courses (Heart)
  const handleToggleSave = (code) => {
    setSavedItems(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  // Enroll selected courses from Crimson Cart directly into Enrolled Courses
  const handleEnrollFromCart = (selectedCodes) => {
    const toAdd = MASTER_CATALOG.filter(c => selectedCodes.includes(c.code)).map(c => ({
      id: `enr-${c.code.replace(/\s+/g, '-')}-${Date.now()}`,
      code: c.code,
      title: c.titleEs,
      component: 'Lecture',
      instructor: c.instructor,
      initials: c.initials,
      school: 'Harvard',
      facility: c.location,
      session: 'Full Term',
      dates: 'Jan. 26, 2026 - Apr. 29, 2026',
      days: c.days,
      time: c.time,
      enrolledCount: `12 / ${c.capacity}`,
      gradingBasis: 'Letter Grades',
      credits: c.credits,
      discussion: null
    }));

    setEnrolledCourses(prev => {
      const existingCodes = new Set(prev.map(p => p.code));
      const uniqueNew = toAdd.filter(item => !existingCodes.has(item.code));
      return [...uniqueNew, ...prev];
    });

    setCartItems(prev => prev.filter(code => !selectedCodes.includes(code)));
  };

  const cartCoursesObjects = MASTER_CATALOG.filter(c => cartItems.includes(c.code));
  const savedCoursesObjects = MASTER_CATALOG.filter(c => savedItems.includes(c.code));

  // Update and persist user profile photo in localStorage
  const handleUpdateAvatar = (dataUrl) => {
    if (!user) return;
    try {
      if (dataUrl) {
        localStorage.setItem(`harvard_avatar_${user.matricula}`, dataUrl);
        localStorage.setItem('harvard_avatar_default', dataUrl);
      } else {
        localStorage.removeItem(`harvard_avatar_${user.matricula}`);
        localStorage.removeItem('harvard_avatar_default');
      }
    } catch {
      // ignore quota errors
    }
    setUser(prev => (prev ? { ...prev, avatarUrl: dataUrl } : prev));
  };

  // Handle successful login from HarvardKey -> open authenticated Student Home ('portal')
  const handleLogin = (authenticatedUser) => {
    const savedAvatar = getSavedAvatar(authenticatedUser.matricula);
    const enrichedUser = {
      ...authenticatedUser,
      avatarUrl: savedAvatar || authenticatedUser.avatarUrl || null
    };
    setUser(enrichedUser);
    setCurrentSubTab('portal');
    const path = viewToPath('courses');
    window.history.pushState({ view: 'courses', subTab: 'portal' }, '', path);
    setCurrentView('courses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle role switch from avatar menu
  const handleSwitchRole = (targetRole) => {
    if (targetRole === 'professor') {
      const mat = 'PROF-050';
      setUser({
        role: 'professor',
        matricula: mat,
        nombres: 'David J.',
        apellidos: 'Malan',
        initials: 'DM',
        carrera: 'Computer Science',
        email: 'malan@harvard.edu',
        recintoId: 1,
        recintoNombre: 'Sede Central (Santo Domingo)',
        periodo: '2026-C3',
        avatarUrl: getSavedAvatar(mat)
      });
    } else if (targetRole === 'admin') {
      const mat = 'ADMIN-01';
      setUser({
        role: 'admin',
        matricula: mat,
        nombres: 'Elena',
        apellidos: 'Vásquez',
        initials: 'EV',
        carrera: 'Office of the University Registrar',
        email: 'registrar@harvard.edu',
        recintoId: 1,
        recintoNombre: 'Sede Central (Santo Domingo)',
        periodo: '2026-C3',
        avatarUrl: getSavedAvatar(mat)
      });
    } else {
      const mat = '2023-0145';
      setUser({
        role: 'student',
        matricula: mat,
        nombres: 'Carlos',
        apellidos: 'Ramírez Peña',
        initials: 'CR',
        carrera: 'Ingeniería de Software',
        email: 'carlos.ramirez@my.harvard.edu',
        recintoId: 1,
        recintoNombre: 'Sede Central (Santo Domingo)',
        periodo: '2026-C3',
        avatarUrl: getSavedAvatar(mat)
      });
    }
    setCurrentSubTab('portal');
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setCurrentSubTab('courses');
    navigateTo('courses', 'courses');
  };

  return (
    <LanguageProvider>
      {/* 0. Standalone Google-Style Probus OAuth Popup Window (/probus-auth?fromPortal=true) */}
      {currentView === 'probus-popup' ? (
        <ProbusSignInPopup />
      ) : (
        <>
          {/* Live Probus Popup Monitor & Auto-Close Controller */}
          {inlineProbusModalOpen && (
            <div
              onClick={() => setInlineProbusModalOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(17, 24, 39, 0.55)',
                backdropFilter: 'blur(3px)',
                zIndex: 2000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem'
              }}
            >
              <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '480px' }}>
                <ProbusSignInPopup
                  externalPopupRef={probusPopupRef}
                  onInlineClose={() => setInlineProbusModalOpen(false)}
                  onInlineSuccess={(syncedData) => applyProbusSyncData(syncedData)}
                />
              </div>
            </div>
          )}

          {/* 1. Full-Screen Flyout Interactive Menu */}
          <FlyoutMenu
            isOpen={menuOpen}
            onClose={() => setMenuOpen(false)}
            onNavigate={(view, subTab) => {
              setMenuOpen(false);
              navigateTo(view, subTab);
            }}
          />

          {/* 2. Official Harvard.edu Homepage */}
          {currentView === 'home' && (
            <LandingPage
              onOpenMenu={() => setMenuOpen(true)}
              onNavigate={navigateTo}
            />
          )}

          {/* 3. HarvardKey Full-Screen Login Screen (login.harvard.edu) */}
          {currentView === 'login' && (
            <SignInPage
              onLogin={handleLogin}
              onBackToSearch={() => navigateTo('courses', 'courses')}
              onNavigateToRegistration={() => navigateTo('registration')}
              onOpenProbusPopup={handleOpenProbusPopup}
            />
          )}

          {/* 4. Cross-Registration Application (my.harvard.edu/new-user-registration) */}
          {currentView === 'registration' && (
            <SignUpPage
              onCancel={() => navigateTo('courses', 'courses')}
              onGoToLogin={() => navigateTo('login')}
              onRegistered={(newUser) => {
                handleLogin(newUser);
              }}
            />
          )}

          {/* 5. my.Harvard Academic Portal (https://my.harvard.edu/) */}
          {currentView === 'courses' && (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-page)' }}>
              {/* Official Harvard Black Top Header */}
              <TopNavbar
                user={user}
                currentView={currentView}
                currentSubTab={currentSubTab}
                onNavigate={navigateTo}
                onSubTabChange={setCurrentSubTab}
                onOpenLogin={() => navigateTo('login')}
                onOpenRegistration={() => navigateTo('registration')}
                onOpenProbusPopup={handleOpenProbusPopup}
                onSwitchRole={handleSwitchRole}
                onUpdateAvatar={handleUpdateAvatar}
                onLogout={handleLogout}
                cartCount={cartItems.length}
                cartCourses={cartCoursesObjects}
                savedCourses={savedCoursesObjects}
                enrolledCourses={enrolledCourses}
                onToggleCart={handleToggleCart}
                onToggleSave={handleToggleSave}
                onEnrollFromCart={handleEnrollFromCart}
              />

              {/* Main Academic Portal */}
              <main style={{ flex: 1 }}>
                <CourseCatalog
                  initialTab={user ? currentSubTab : 'courses'}
                  initialSearchQuery={initialSearchQuery}
                  user={user}
                  onUpdateAvatar={handleUpdateAvatar}
                  onTabChange={(tab) => {
                    if (user) setCurrentSubTab(tab);
                  }}
                  onOpenLogin={() => navigateTo('login')}
                  onOpenRegistration={() => navigateTo('registration')}
                  onSelectSchool={() => {}}
                  onSelectCourse={() => {}}
                  cartItems={cartItems}
                  onToggleCart={handleToggleCart}
                  savedItems={savedItems}
                  onToggleSave={handleToggleSave}
                  enrolledCourses={enrolledCourses}
                  onUpdateEnrolledCourses={setEnrolledCourses}
                />
              </main>

              {/* Official Harvard Dark Footer */}
              <SiteFooter />
            </div>
          )}
        </>
      )}
    </LanguageProvider>
  );
}
