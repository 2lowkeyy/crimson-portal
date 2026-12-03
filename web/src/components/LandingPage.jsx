import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  HarvardShield,
  HarvardFooterLogo,
  IconSearch,
  IconChevronRight
} from './CrimsonIcons';

export const LandingPage = ({ onOpenMenu, onNavigate }) => {
  const { lang, toggleLang } = useLanguage();
  const isEn = lang === 'en';
  const [activeAccordion, setActiveAccordion] = useState('novel');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchClosing, setSearchClosing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenSearch = () => {
    setSearchClosing(false);
    setSearchQuery('');
    setSearchOpen(true);
  };

  const handleCloseSearch = (callback) => {
    if (!searchOpen || searchClosing) return;
    setSearchClosing(true);
    setTimeout(() => {
      setSearchOpen(false);
      setSearchClosing(false);
      setSearchQuery('');
      if (typeof callback === 'function') {
        callback();
      }
    }, 250);
  };

  // Smart scroll-up header state: visible at top, hides on scroll down, reappears on scroll up
  const [showHeader, setShowHeader] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY || window.pageYOffset;

      if (currentY < 60) {
        setShowHeader(true);
        setIsScrolled(false);
      } else {
        setIsScrolled(true);
        if (currentY < lastScrollY.current - 4) {
          // Scrolling UP -> show top bar
          setShowHeader(true);
        } else if (currentY > lastScrollY.current + 8 && currentY > 120) {
          // Scrolling DOWN -> hide top bar
          setShowHeader(false);
          setSearchOpen(false);
        }
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Observe elements with .an-will-animate to apply .an-was-on-viewport when scrolled into view
  useEffect(() => {
    const animElements = document.querySelectorAll('.an-will-animate');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('an-was-on-viewport');
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    animElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const toggleAccordion = (key) => {
    setActiveAccordion(activeAccordion === key ? null : key);
  };

  // Search index for live homepage search
  const searchCatalog = [
    {
      category: isEn ? 'Course Catalog' : 'Catálogo de Cursos',
      title: isEn ? 'CS 50 — Introduction to Computer Science' : 'CS 50 — Introducción a las Ciencias de la Computación',
      subtitle: 'David J. Malan · Faculty of Arts & Sciences',
      query: 'CS 50',
      targetView: 'courses'
    },
    {
      category: isEn ? 'Course Catalog' : 'Catálogo de Cursos',
      title: isEn ? 'INF 510 — Software Engineering II' : 'INF 510 — Ingeniería de Software II',
      subtitle: 'A-101 · Edificio A · 4 Credits',
      query: 'INF 510',
      targetView: 'courses'
    },
    {
      category: isEn ? 'Course Catalog' : 'Catálogo de Cursos',
      title: isEn ? 'INF 520 — Microservices Architecture & Distributed Systems' : 'INF 520 — Arquitectura de Microservicios y Sistemas Distribuidos',
      subtitle: 'James Waldo · B-105 · Edificio B',
      query: 'INF 520',
      targetView: 'courses'
    },
    {
      category: isEn ? 'Course Catalog' : 'Catálogo de Cursos',
      title: isEn ? 'COMPSCI 181 — Machine Learning & Artificial Intelligence' : 'COMPSCI 181 — Aprendizaje Automático e Inteligencia Artificial',
      subtitle: 'Alexander Rush · School of Engineering',
      query: 'COMPSCI 181',
      targetView: 'courses'
    },
    {
      category: isEn ? 'Research & In Focus' : 'Investigación',
      title: isEn ? 'NEUROBIO 215 — The Discipline of Neurobiology' : 'NEUROBIO 215 — La Disciplina de la Neurobiología',
      subtitle: 'Michael Greenberg · Harvard Medical School',
      query: 'NEUROBIO',
      targetView: 'courses'
    },
    {
      category: isEn ? 'Admissions & Access' : 'Admisiones y Registro',
      title: isEn ? 'Cross-Registration & New User Registration' : 'Registro de Nuevo Usuario y Registro Cruzado',
      subtitle: isEn ? 'Create a new student account for my.Harvard' : 'Crear una nueva cuenta estudiantil para my.Harvard',
      query: '',
      targetView: 'registration'
    },
    {
      category: isEn ? 'Student Portal' : 'Portal Estudiantil',
      title: isEn ? 'HarvardKey Sign In — Student, Faculty & Admin Portal' : 'Iniciar Sesión HarvardKey — Portal de Estudiante, Maestro y Admin',
      subtitle: 'my.harvard.edu',
      query: '',
      targetView: 'login'
    }
  ];

  const liveSearchResults = searchCatalog.filter(item => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    handleCloseSearch(() => {
      onNavigate('courses', 'courses', q);
    });
  };

  const handleSelectSearchResult = (item) => {
    handleCloseSearch(() => {
      if (item.targetView === 'registration') {
        onNavigate('registration');
      } else if (item.targetView === 'login') {
        onNavigate('login');
      } else {
        onNavigate('courses', 'courses', item.query);
      }
    });
  };

  const experts = [
    {
      name: 'Emery Brown',
      desc: isEn ? "Learn more about Emery's insights" : 'Conoce más sobre los descubrimientos de Emery',
      img: '/harvard_assets/home/Emery-Brown-vertical.jpg',
      delayClass: 'an-delay-1'
    },
    {
      name: 'Michael Greenberg',
      desc: isEn ? "Learn more about Michael's work" : 'Conoce más sobre el trabajo de Michael',
      img: '/harvard_assets/home/Michael-Greenberg.jpg',
      delayClass: 'an-delay-2'
    },
    {
      name: 'Katharina Meyer',
      desc: isEn ? "Learn more about Katharina's research" : 'Conoce más sobre la investigación de Katharina',
      img: '/harvard_assets/home/Katharina-Meyer.jpg',
      delayClass: 'an-delay-3'
    }
  ];

  const dementiaArticles = [
    {
      title: isEn
        ? "Environmental exposures are associated with Alzheimer's disease and dementia"
        : 'Las exposiciones ambientales están asociadas con el Alzheimer y la demencia',
      img: '/harvard_assets/home/2026/11/848_particle_head_silhouette.png'
    },
    {
      title: isEn
        ? 'A test for new biomarkers of dementia'
        : 'Una prueba para nuevos biomarcadores de demencia',
      img: '/harvard_assets/home/2026/10/cards_david_walt.jpg'
    },
    {
      title: isEn
        ? "Approaching Alzheimer's from three different angles"
        : 'Abordando el Alzheimer desde tres ángulos diferentes',
      img: '/harvard_assets/home/2026/10/cards_brain_puzzle.jpg'
    },
    {
      title: isEn
        ? 'Optimism may lower the risk of developing dementia'
        : 'El optimismo puede reducir el riesgo de desarrollar demencia',
      img: '/harvard_assets/home/2026/10/cards_optimism.jpg'
    },
    {
      title: isEn
        ? 'A common sleep drug may be linked to an increased dementia risk'
        : 'Un fármaco común para dormir podría vincularse con mayor riesgo de demencia',
      img: '/harvard_assets/home/2026/10/cards_brain_pillsv2.jpg'
    }
  ];

  const nervousSystemCols = [
    {
      id: 'rhythm',
      title: isEn
        ? "How we perceive what's happening inside our bodies"
        : 'Cómo percibimos lo que ocurre dentro de nuestro cuerpo',
      text: isEn
        ? 'Interoception, the perception of internal signals from the body, could be implicated in anxiety, addiction, eating disorders, and chronic pain.'
        : 'La interocepción, la percepción de señales internas del cuerpo, podría estar implicada en la ansiedad, adicciones, trastornos alimentarios y dolor crónico.'
    },
    {
      id: 'digestion',
      title: isEn
        ? 'Why digestion is so connected to the brain'
        : 'Por qué la digestión está tan conectada con el cerebro',
      text: isEn
        ? "The gut's enteric nervous system is constantly influencing our mood, our wants, and our needs."
        : 'El sistema nervioso entérico del intestino influye constantemente en nuestro estado de ánimo, deseos y necesidades.'
    },
    {
      id: 'heart',
      title: isEn
        ? 'How the brain and the heart are connected'
        : 'Cómo se conectan el cerebro y el corazón',
      text: isEn
        ? 'Thoughts and emotions can affect heart health, and what happens to the heart, likewise, can influence the health of the brain.'
        : 'Los pensamientos y emociones afectan la salud cardíaca y, del mismo modo, lo que ocurre en el corazón influye en la salud cerebral.'
    },
    {
      id: 'smell',
      title: isEn
        ? 'Why smell and memory are so strongly linked'
        : 'Por qué el olfato y la memoria están tan estrechamente unidos',
      text: isEn
        ? 'Smell signals get sent to areas of the brain involved in generating emotions and storing and organizing memories.'
        : 'Las señales olfativas se envían a áreas del cerebro encargadas de generar emociones y almacenar y organizar recuerdos.'
    }
  ];

  const relatedTopics = isEn
    ? ['Transformative Treatments', 'The Brain', 'Informed Aging']
    : ['Tratamientos Transformadores', 'El Cerebro', 'Envejecimiento Informado'];

  return (
    <div style={{ background: '#2b0c23', color: '#ffffff', minHeight: '100vh', overflowX: 'hidden', position: 'relative' }}>
      {/* 1. Official Harvard Translucent & Smart Scroll-Up Topbar */}
      <header style={{
        background: isScrolled
          ? 'rgba(14, 14, 14, 0.94)'
          : 'linear-gradient(180deg, rgba(12, 4, 10, 0.72) 0%, rgba(12, 4, 10, 0.32) 68%, rgba(12, 4, 10, 0) 100%)',
        backdropFilter: isScrolled ? 'blur(8px)' : 'none',
        borderBottom: isScrolled ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '0 0 0 2.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '72px',
        transform: (showHeader || searchOpen) ? 'translateY(0)' : 'translateY(-100%)',
        transition: 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease'
      }}>
        {/* Left: Harvard Veritas Brand + Alert Link */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '3.25rem' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              onNavigate('home');
            }}
          >
            <HarvardShield size={36} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '1.15rem',
                letterSpacing: '0.1em',
                fontFamily: 'Playfair Display, Georgia, serif',
                lineHeight: 1.05
              }}>
                HARVARD
              </span>
              <span style={{
                color: '#ffffff',
                fontWeight: 400,
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                fontFamily: 'Playfair Display, Georgia, serif',
                lineHeight: 1.25
              }}>
                UNIVERSITY
              </span>
            </div>
          </div>

          {/* Center-Left: Live Alert Banner with Red Dot */}
          <div style={{
            fontSize: '0.875rem',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#df072e',
              display: 'inline-block',
              flexShrink: 0
            }} />
            <span
              onClick={() => onNavigate('courses')}
              style={{ cursor: 'pointer', fontWeight: 500, letterSpacing: '-0.01em' }}
            >
              {isEn
                ? 'Learn about our lawsuits to protect our students and researchers'
                : 'Conoce nuestras acciones legales para proteger a nuestros estudiantes e investigadores'}
            </span>
          </div>
        </div>

        {/* Right Controls: Language Toggle + Flush Search (#0e0e0e) and Menu (#292c2f) blocks */}
        <div style={{ display: 'flex', alignItems: 'stretch', height: '100%' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0 14px'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'rgba(14, 14, 14, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: '4px',
              padding: '2px',
              backdropFilter: 'blur(4px)'
            }}>
              <button
                type="button"
                onClick={() => toggleLang('en')}
                style={{
                  background: isEn ? '#A41034' : 'transparent',
                  color: isEn ? '#ffffff' : '#d1d5db',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '3px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => toggleLang('es')}
                style={{
                  background: !isEn ? '#A41034' : 'transparent',
                  color: !isEn ? '#ffffff' : '#d1d5db',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '3px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                ES
              </button>
            </div>
          </div>

          {/* Search Trigger / In-Place Expanding Search Box (Exact match to harvard.edu original with Open & Close Animation) */}
          {!searchOpen && !searchClosing ? (
            <button
              onClick={handleOpenSearch}
              style={{
                background: '#0e0e0e',
                border: 'none',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '0.9375rem',
                fontWeight: 500,
                cursor: 'pointer',
                padding: '0 26px',
                height: '100%',
                transition: 'background 0.15s ease'
              }}
            >
              <IconSearch size={17} color="#ffffff" />
              <span>{isEn ? 'Search' : 'Buscar'}</span>
            </button>
          ) : (
            <div
              style={{
                position: 'relative',
                width: '410px',
                height: '100%',
                background: '#0e0e0e',
                padding: '7px 10px',
                display: 'flex',
                alignItems: 'center',
                animation: searchClosing
                  ? 'harvardSearchBoxCollapse 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards'
                  : 'harvardSearchBoxExpand 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards'
              }}
            >
              {/* Thin white-bordered input frame inside topbar */}
              <form
                onSubmit={handleSearchSubmit}
                style={{
                  width: '100%',
                  height: '100%',
                  border: '1px solid rgba(255, 255, 255, 0.72)',
                  borderRadius: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 10px 0 12px',
                  background: '#0e0e0e',
                  overflow: 'hidden'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', opacity: 0.55, marginRight: '6px', flexShrink: 0 }}>
                  <IconSearch size={15} color="#9ca3af" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isEn ? 'Search Harvard University' : 'Buscar en Harvard University'}
                  autoFocus
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#ffffff',
                    fontSize: '0.875rem',
                    fontFamily: 'inherit'
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleCloseSearch()}
                  title={isEn ? 'Close search' : 'Cerrar búsqueda'}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255, 255, 255, 0.32)',
                    background: 'transparent',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    padding: 0,
                    fontSize: '0.85rem',
                    lineHeight: 1,
                    transform: searchClosing ? 'rotate(90deg) scale(0.85)' : 'rotate(0deg) scale(1)',
                    transition: 'transform 0.22s ease, border-color 0.15s ease'
                  }}
                >
                  ✕
                </button>
              </form>

              {/* Compact Attached Dropdown Box (#212529) directly below the 410px search input */}
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#212529',
                  padding: '1.15rem 1.35rem 1.25rem',
                  boxShadow: '0 14px 30px rgba(0, 0, 0, 0.45)',
                  zIndex: 120,
                  animation: searchClosing
                    ? 'harvardSearchDropdownClose 0.23s cubic-bezier(0.4, 0, 0.2, 1) forwards'
                    : 'harvardSearchDropdownOpen 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                }}
              >
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#ffffff',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    marginBottom: '0.75rem'
                  }}
                >
                  {searchQuery.trim()
                    ? (isEn ? 'SEARCH RESULTS' : 'RESULTADOS DE BÚSQUEDA')
                    : (isEn ? 'QUICK LINKS' : 'ENLACES RÁPIDOS')}
                </div>

                {!searchQuery.trim() ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseSearch(() => {
                          onNavigate('courses', 'courses', '');
                        });
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#ffffff',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      {isEn ? 'A to Z index' : 'Índice de la A a la Z'}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '240px', overflowY: 'auto' }}>
                    {liveSearchResults.length > 0 ? (
                      liveSearchResults.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectSearchResult(item)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: '4px 0',
                            color: '#ffffff',
                            textAlign: 'left',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            borderBottom: idx < liveSearchResults.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none'
                          }}
                        >
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#ffffff' }}>
                            {item.title}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: '#9ca3af' }}>
                            {item.subtitle}
                          </span>
                        </button>
                      ))
                    ) : (
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: '#ffffff',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          textAlign: 'left',
                          cursor: 'pointer'
                        }}
                      >
                        {isEn
                          ? `Search "${searchQuery}" in Course Catalog →`
                          : `Buscar "${searchQuery}" en el Catálogo de Cursos →`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Menu Trigger */}
          <button
            onClick={onOpenMenu}
            style={{
              background: '#141618',
              border: 'none',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.9375rem',
              fontWeight: 500,
              padding: '0 28px',
              height: '100%',
              cursor: 'pointer',
              transition: 'background 0.15s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#292c2f'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#141618'}
          >
            <span style={{
              display: 'inline-flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '5px',
              width: '18px'
            }}>
              <span style={{ display: 'block', width: '18px', height: '2px', background: '#ffffff' }} />
              <span style={{ display: 'block', width: '18px', height: '2px', background: '#ffffff' }} />
            </span>
            <span>{isEn ? 'Menu' : 'Menú'}</span>
          </button>
        </div>
      </header>

      {/* 2. Hero Section: "Neurobiology" In Focus with Pink Brain MRI Wallpaper */}
      <section style={{
        position: 'relative',
        minHeight: '760px',
        backgroundImage: 'url(/harvard_assets/home/AdobeStock_2168514819b.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center 0%',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#2b0c23',
        padding: '9.5rem 2.5rem 5rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(43, 12, 35, 0.12) 0%, rgba(43, 12, 35, 0.42) 38%, rgba(43, 12, 35, 0.88) 72%, #2b0c23 100%)',
          zIndex: 1
        }} />

        <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 4rem' }}>
            <h1 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(3.5rem, 6.5vw, 5.5rem)',
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              marginBottom: '1.5rem',
              color: '#ffffff'
            }}>
              {isEn ? 'Neurobiology' : 'Neurobiología'}
            </h1>
            <p style={{
              fontSize: '1.15rem',
              lineHeight: 1.6,
              color: '#f3f4f6',
              margin: '0 auto'
            }}>
              {isEn
                ? 'Harvard researchers are exploring the complexities of the brain and the nervous system, and uncovering ways to treat and prevent diseases like dementia, multiple sclerosis, and ALS.'
                : 'Los investigadores de Harvard exploran las complejidades del cerebro y el sistema nervioso, descubriendo nuevas formas de tratar y prevenir enfermedades como la demencia, la esclerosis múltiple y la ELA.'}
            </p>
          </div>

          <div
            className="an-will-animate"
            style={{
              marginTop: '4rem',
              marginLeft: 'auto',
              maxWidth: '520px',
              textAlign: 'left'
            }}
          >
            <h3 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: '1.85rem',
              fontWeight: 400,
              marginBottom: '0.6rem',
              color: '#ffffff'
            }}>
              {isEn ? 'Supporting research' : 'Apoyando la investigación'}
            </h3>
            <p style={{
              fontSize: '0.95rem',
              lineHeight: 1.6,
              color: '#e5e7eb',
              marginBottom: '1.25rem'
            }}>
              {isEn
                ? "Harvard recently announced an investment of $150 million—one of the largest direct investments in faculty research in Harvard's history—to support the advancement of promising areas of scientific research."
                : 'Harvard anunció recientemente una inversión de $150 millones —una de las mayores inversiones directas en investigación docente en la historia de Harvard— para impulsar áreas prometedoras de investigación científica.'}
            </p>
            <div
              onClick={() => onNavigate('courses')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                color: '#ffffff',
                fontWeight: 500,
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              <span style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: '#ffffff',
                color: '#2b0c23',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                →
              </span>
              <span>{isEn ? 'Learn more about the investment' : 'Conoce más sobre la inversión'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Research Stories in Dark Theme (#2b0c23) */}
      <section style={{ background: '#2b0c23', padding: '6rem 2.5rem 5rem' }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto' }}>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '5rem',
            alignItems: 'center',
            marginBottom: '7rem'
          }}>
            <div className="an-will-animate an-will-animate--left">
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
                fontWeight: 400,
                lineHeight: 1.15,
                marginBottom: '1.25rem'
              }}>
                {isEn ? 'Demystifying the migraine' : 'Desmitificando la migraña'}
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.65, color: '#e2e8f0', marginBottom: '1.75rem', maxWidth: '520px' }}>
                {isEn
                  ? 'Michael Moskowitz, Harvard Medical School professor of neurology, has made multiple discoveries that have revolutionized thinking about migraines, deepened knowledge about why some treatments work, and led to new treatments that are available and prescribed now.'
                  : 'Michael Moskowitz, profesor de neurología de la Escuela de Medicina de Harvard, ha realizado múltiples descubrimientos que han revolucionado la comprensión de las migrañas y dado lugar a nuevos tratamientos disponibles hoy en día.'}
              </p>
              <div
                onClick={() => onNavigate('courses')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', color: '#ffffff', fontWeight: 500, fontSize: '0.9375rem', cursor: 'pointer' }}
              >
                <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', color: '#2b0c23', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  →
                </span>
                <span>{isEn ? "Learn more about Michael's research" : 'Conoce más sobre la investigación de Michael'}</span>
              </div>
            </div>

            <div
              className="an-will-animate an-will-animate--right img-zoom-hover"
              style={{
                borderRadius: '4px',
                overflow: 'hidden',
                boxShadow: '0 20px 30px -5px rgba(0,0,0,0.6)'
              }}
            >
              <img
                src="/harvard_assets/home/2026/11/032626_moskowitz_055.jpeg"
                alt="Michael Moskowitz in Harvard Lab"
                style={{ width: '100%', height: '460px', display: 'block', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '5rem',
            alignItems: 'center',
            marginBottom: '7rem'
          }}>
            <div
              className="an-will-animate an-will-animate--left img-zoom-hover"
              style={{
                borderRadius: '4px',
                overflow: 'hidden',
                boxShadow: '0 20px 30px -5px rgba(0,0,0,0.6)'
              }}
            >
              <img
                src="/harvard_assets/home/2026/11/848_arlotta_brain_organoids.jpg"
                alt="Epstein-Barr microscopic cells"
                style={{ width: '100%', height: '460px', display: 'block', objectFit: 'cover' }}
              />
            </div>

            <div className="an-will-animate an-will-animate--right">
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
                fontWeight: 400,
                lineHeight: 1.15,
                marginBottom: '1.25rem'
              }}>
                {isEn
                  ? "Uncovering Epstein-Barr's connection to multiple sclerosis"
                  : 'Descubriendo la conexión del virus Epstein-Barr con la esclerosis múltiple'}
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.65, color: '#e2e8f0', marginBottom: '1.75rem', maxWidth: '520px' }}>
                {isEn
                  ? 'Harvard researchers published a landmark study confirming the Epstein-Barr virus as the leading cause of multiple sclerosis, and found that healthy diets in midlife may benefit long-term cognitive health.'
                  : 'Investigadores de Harvard publicaron un estudio histórico que confirma al virus de Epstein-Barr como la causa principal de la esclerosis múltiple, y hallaron que una dieta saludable beneficia la salud cognitiva a largo plazo.'}
              </p>
              <div
                onClick={() => onNavigate('courses')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', color: '#ffffff', fontWeight: 500, fontSize: '0.9375rem', cursor: 'pointer' }}
              >
                <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', color: '#2b0c23', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  →
                </span>
                <span>{isEn ? 'Learn more about the study' : 'Conoce más sobre el estudio'}</span>
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '5rem',
            alignItems: 'center',
            marginBottom: '4rem'
          }}>
            <div className="an-will-animate an-will-animate--left">
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
                fontWeight: 400,
                lineHeight: 1.15,
                marginBottom: '1.25rem'
              }}>
                {isEn ? 'Reversing the course of ALS' : 'Revirtiendo el curso de la ELA'}
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.65, color: '#e2e8f0', marginBottom: '1.75rem', maxWidth: '520px' }}>
                {isEn
                  ? 'Merit Cudkowicz, a Harvard Medical School professor of neurology, co-authored a paper on a new drug that can radically slow and even reverse the course of the disease in a small subset of patients with a rare genetic variant.'
                  : 'Merit Cudkowicz, profesora de neurología en la Escuela de Medicina de Harvard, fue coautora de un estudio sobre un nuevo fármaco capaz de frenar e incluso revertir el curso de la enfermedad en pacientes con una variante genética.'}
              </p>
              <div
                onClick={() => onNavigate('courses')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', color: '#ffffff', fontWeight: 500, fontSize: '0.9375rem', cursor: 'pointer' }}
              >
                <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', color: '#2b0c23', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  →
                </span>
                <span>{isEn ? "Learn more about Merit's work" : 'Conoce más sobre el trabajo de Merit'}</span>
              </div>
            </div>

            <div
              className="an-will-animate an-will-animate--right img-zoom-hover"
              style={{
                borderRadius: '4px',
                overflow: 'hidden',
                boxShadow: '0 20px 30px -5px rgba(0,0,0,0.6)'
              }}
            >
              <img
                src="/harvard_assets/home/2026/08/merit.cudkowicz.jpg"
                alt="Dr. Merit Cudkowicz"
                style={{ width: '100%', height: '460px', display: 'block', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Light Section: "Our nervous system experts" Spotlight */}
      <section style={{
        background: '#f7f7f8',
        color: '#111827',
        padding: '6rem 2.5rem'
      }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
          <h2
            className="an-will-animate"
            style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
              fontWeight: 400,
              marginBottom: '3rem'
            }}
          >
            {isEn ? 'Our nervous system experts' : 'Nuestros expertos en el sistema nervioso'}
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '2.5rem',
            marginBottom: '6rem'
          }}>
            {experts.map(expert => (
              <div
                key={expert.name}
                className={`an-will-animate ${expert.delayClass} img-zoom-hover`}
                onClick={() => onNavigate('courses')}
                style={{
                  position: 'relative',
                  height: '540px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 10px 20px -3px rgba(0,0,0,0.15)'
                }}
              >
                <img
                  src={expert.img}
                  alt={expert.name}
                  className="zoom-target"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: 1
                  }}
                />

                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 45%, transparent 70%)',
                  zIndex: 2
                }} />

                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '2rem 1.75rem',
                  color: '#ffffff',
                  zIndex: 3
                }}>
                  <h3 style={{
                    fontFamily: 'Playfair Display, Georgia, serif',
                    fontSize: '1.85rem',
                    fontWeight: 400,
                    marginBottom: '0.75rem'
                  }}>
                    {expert.name}
                  </h3>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: '#ffffff', fontWeight: 500 }}>
                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ffffff', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                      →
                    </span>
                    <span>{expert.desc}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '5rem' }}>
            <div
              className="an-will-animate"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
                fontWeight: 400,
                margin: 0
              }}>
                {isEn ? "Dementia and Alzheimer's" : 'Demencia y Alzheimer'}
              </h2>
              <div
                onClick={() => onNavigate('courses')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: '#111827',
                  cursor: 'pointer'
                }}
              >
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#111827', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  →
                </span>
                <span>{isEn ? "Explore Harvard's Aging Brain Study" : 'Explora el Estudio del Cerebro en Envejecimiento de Harvard'}</span>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: '4rem',
              alignItems: 'start'
            }}>
              <div
                className="an-will-animate an-delay-1 img-zoom-hover"
                style={{ cursor: 'pointer' }}
                onClick={() => onNavigate('courses')}
              >
                <div style={{ overflow: 'hidden', borderRadius: '4px', marginBottom: '1.25rem' }}>
                  <img
                    src="/harvard_assets/home/2026/10/cards_alzheimers_panel.jpg"
                    alt="Dementia and Alzheimer's Research Panel"
                    style={{ width: '100%', height: '360px', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <h3 style={{
                  fontFamily: 'Playfair Display, Georgia, serif',
                  fontSize: '1.85rem',
                  fontWeight: 400,
                  lineHeight: 1.25,
                  marginBottom: '0.75rem',
                  color: '#111827'
                }}>
                  {isEn
                    ? "Recent findings are demystifying Alzheimer's disease"
                    : 'Hallazgos recientes están desmitificando la enfermedad de Alzheimer'}
                </h3>
                <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: 1.6 }}>
                  {isEn
                    ? "Radcliffe Institute for Advanced Study's Next in Science series brought experts together to discuss current Alzheimer's research and explore potential breakthroughs in the future."
                    : 'La serie Next in Science del Instituto Radcliffe reunió a expertos para analizar las investigaciones actuales sobre el Alzheimer y explorar posibles avances futuros.'}
                </p>
              </div>

              <div className="an-will-animate an-delay-2" style={{ display: 'flex', flexDirection: 'column' }}>
                {dementiaArticles.map((item) => (
                  <div
                    key={item.title}
                    onClick={() => onNavigate('courses')}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1.5rem',
                      padding: '1.25rem 0',
                      borderBottom: '1px solid #e5e7eb',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      const titleEl = e.currentTarget.querySelector('.item-title');
                      if (titleEl) titleEl.style.color = '#A41034';
                    }}
                    onMouseLeave={(e) => {
                      const titleEl = e.currentTarget.querySelector('.item-title');
                      if (titleEl) titleEl.style.color = '#111827';
                    }}
                  >
                    <span
                      className="item-title"
                      style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#111827',
                        lineHeight: 1.4,
                        transition: 'color 0.15s ease'
                      }}
                    >
                      {item.title}
                    </span>
                    <img
                      src={item.img}
                      alt={item.title}
                      style={{
                        width: '96px',
                        height: '72px',
                        objectFit: 'cover',
                        borderRadius: '2px',
                        flexShrink: 0
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Dark Section: "How the nervous system works" */}
      <section style={{
        background: '#2b0c23',
        color: '#ffffff',
        padding: '6rem 2.5rem'
      }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
          <div
            className="an-will-animate"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <h2 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
              fontWeight: 400,
              margin: 0
            }}>
              {isEn ? 'How the nervous system works' : 'Cómo funciona el sistema nervioso'}
            </h2>
            <div
              onClick={() => onNavigate('courses')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#ffffff', cursor: 'pointer' }}
            >
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#ffffff', color: '#2b0c23', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                →
              </span>
              <span>{isEn ? 'Explore the K. Lisa Yang Brain-Body Center at Harvard' : 'Explora el Centro Cerebro-Cuerpo K. Lisa Yang en Harvard'}</span>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.2)', marginBottom: '3.5rem' }} />

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '3rem',
            marginBottom: '5rem'
          }}>
            {nervousSystemCols.map(col => (
              <div key={col.id} className="an-will-animate">
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.85rem', lineHeight: 1.35 }}>
                  {col.title}
                </h3>
                <p style={{ fontSize: '0.925rem', color: '#e2e8f0', lineHeight: 1.6 }}>
                  {col.text}
                </p>
              </div>
            ))}
          </div>

          <div
            className="an-will-animate"
            style={{
              background: 'radial-gradient(circle at center, #3b0f34 0%, #170316 100%)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '8px',
              padding: '4rem 3rem',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <h3 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: '2.5rem',
              fontWeight: 400,
              marginBottom: '1rem'
            }}>
              {isEn ? 'Inside the brain' : 'Dentro del cerebro'}
            </h3>
            <p style={{ maxWidth: '640px', fontSize: '1.05rem', color: '#e2e8f0', lineHeight: 1.65, marginBottom: '2rem' }}>
              {isEn
                ? 'Harvard scientists are finding answers to some of the deepest questions about the brain, including how memories form, what neurons in the brain "want," and what happens when we daydream.'
                : 'Los científicos de Harvard están respondiendo algunas de las preguntas más profundas sobre el cerebro, incluyendo cómo se forman los recuerdos, qué buscan las neuronas y qué sucede cuando soñamos despiertos.'}
            </p>
            <div
              onClick={() => onNavigate('courses')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#ffffff', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}
            >
              <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', color: '#2b0c23', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                →
              </span>
              <span>{isEn ? "Explore Harvard's work creating the first complete map of a fruit fly brain" : 'Explora el trabajo de Harvard creando el primer mapa completo del cerebro'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Light Section: "Autism and ADHD" & Interactive Accordion */}
      <section style={{
        background: '#ffffff',
        color: '#111827',
        padding: '6rem 2.5rem'
      }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
          <div
            className="an-will-animate"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <h2 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2.2rem, 3.5vw, 2.85rem)',
              fontWeight: 400,
              margin: 0
            }}>
              {isEn ? 'Autism and ADHD' : 'Autismo y TDAH'}
            </h2>
            <div
              onClick={() => onNavigate('courses')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#A41034', cursor: 'pointer' }}
            >
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#A41034', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                →
              </span>
              <span>{isEn ? 'Explore the Tan-Yang Center for Autism Research at Harvard' : 'Explora el Centro Tan-Yang para la Investigación del Autismo en Harvard'}</span>
            </div>
          </div>

          <div style={{ marginTop: '3.5rem', borderTop: '1px solid #e5e7eb', paddingTop: '3.5rem' }}>
            <h3
              className="an-will-animate"
              style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: '1.85rem',
                fontWeight: 400,
                marginBottom: '2rem'
              }}
            >
              {isEn ? 'Advancing support and exploring new strategies' : 'Avanzando en el apoyo y explorando nuevas estrategias'}
            </h3>

            <div className="c-accordion an-will-animate" style={{ borderBottom: '1px solid #e5e7eb' }}>
              <div className={`c-accordion__row ${activeAccordion === 'novel' ? 'active' : ''}`} style={{ borderTop: '1px solid #e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => toggleAccordion('novel')}
                  className="c-accordion__header"
                  style={{ color: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '1.5rem 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ fontSize: '1.25rem', fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 600 }}>
                    {isEn ? 'Novel treatments' : 'Tratamientos innovadores'}
                  </span>
                  <span style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid #111827',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    transform: activeAccordion === 'novel' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.25s ease'
                  }}>
                    {activeAccordion === 'novel' ? '−' : '+'}
                  </span>
                </button>
                {activeAccordion === 'novel' && (
                  <div style={{ paddingBottom: '1.75rem', fontSize: '1rem', color: '#4b5563', lineHeight: 1.65, maxWidth: '820px' }}>
                    {isEn
                      ? "Harvard experts are advancing exciting new treatments for neurological disorders, including creating wearable robotics to help people with Parkinson's walk without freezing, and finding safe and effective ways to deliver medication into the brain."
                      : 'Los expertos de Harvard están desarrollando nuevos tratamientos para trastornos neurológicos, incluyendo robótica portátil para ayudar a personas con Parkinson a caminar con fluidez y métodos seguros para administrar medicamentos al cerebro.'}
                  </div>
                )}
              </div>

              <div className={`c-accordion__row ${activeAccordion === 'psychedelics' ? 'active' : ''}`} style={{ borderTop: '1px solid #e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => toggleAccordion('psychedelics')}
                  className="c-accordion__header"
                  style={{ color: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '1.5rem 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ fontSize: '1.25rem', fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 600 }}>
                    {isEn ? 'Psychedelics' : 'Psicodélicos terapéuticos'}
                  </span>
                  <span style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid #111827',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    transform: activeAccordion === 'psychedelics' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.25s ease'
                  }}>
                    {activeAccordion === 'psychedelics' ? '−' : '+'}
                  </span>
                </button>
                {activeAccordion === 'psychedelics' && (
                  <div style={{ paddingBottom: '1.75rem', fontSize: '1rem', color: '#4b5563', lineHeight: 1.65, maxWidth: '820px' }}>
                    {isEn
                      ? 'Findings around using psychedelic drugs like ketamine to help mental health disorders is promising, but Harvard experts highlight the importance of more research and the need for safety standards.'
                      : 'Los hallazgos sobre el uso terapéutico de compuestos como la ketamina para trastornos de salud mental son prometedores, aunque los expertos de Harvard destacan la importancia de mayor investigación y estándares de seguridad.'}
                  </div>
                )}
              </div>

              <div className={`c-accordion__row ${activeAccordion === 'mindfulness' ? 'active' : ''}`} style={{ borderTop: '1px solid #e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => toggleAccordion('mindfulness')}
                  className="c-accordion__header"
                  style={{ color: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '1.5rem 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ fontSize: '1.25rem', fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 600 }}>
                    {isEn ? 'Mindfulness' : 'Atención plena (Mindfulness)'}
                  </span>
                  <span style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid #111827',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    transform: activeAccordion === 'mindfulness' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.25s ease'
                  }}>
                    {activeAccordion === 'mindfulness' ? '−' : '+'}
                  </span>
                </button>
                {activeAccordion === 'mindfulness' && (
                  <div style={{ paddingBottom: '1.75rem', fontSize: '1rem', color: '#4b5563', lineHeight: 1.65, maxWidth: '820px' }}>
                    {isEn
                      ? 'Research on meditation and mindfulness have shown that it can be helpful for relieving stress, dealing with anxiety, countering burnout, processing fear, and even alleviating chronic pain.'
                      : 'Las investigaciones sobre meditación y atención plena han demostrado su eficacia para aliviar el estrés, tratar la ansiedad, contrarrestar el agotamiento y aliviar el dolor crónico.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Official www.harvard.edu Dark Footer */}
      <footer style={{
        background: '#111111',
        color: '#ffffff',
        borderTop: '1px solid #222222',
        padding: '5rem 2.5rem 3.5rem'
      }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
          <div style={{ marginBottom: '4rem', paddingBottom: '3rem', borderBottom: '1px solid #262626' }}>
            <span style={{ fontSize: '0.75rem', letterSpacing: '0.15em', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>
              {isEn ? 'YOU MAY ALSO LIKE' : 'TAMBIÉN TE PUEDE INTERESAR'}
            </span>
            <h2 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: '2.5rem',
              fontWeight: 400,
              marginBottom: '2rem'
            }}>
              {isEn ? 'Related In Focus topics' : 'Temas relacionados En Foco'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '600px' }}>
              {relatedTopics.map(topic => (
                <div
                  key={topic}
                  onClick={() => onNavigate('courses')}
                  style={{
                    padding: '1rem 0',
                    borderBottom: '1px solid #262626',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'color 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#fca5a5'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#ffffff'}
                >
                  <span style={{ fontSize: '1.125rem', fontWeight: 500 }}>{topic}</span>
                  <IconChevronRight size={18} color="#9ca3af" />
                </div>
              ))}
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '3rem',
            marginBottom: '4rem'
          }}>
            <div>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
                {isEn ? 'Security & Brand' : 'Seguridad y Marca'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
                <span>{isEn ? 'Report Copyright Infringement' : 'Reportar Infracción de Derechos de Autor'}</span>
                <span>{isEn ? 'Report Security Issue' : 'Reportar Problema de Seguridad'}</span>
                <span>{isEn ? 'Trademark Notice' : 'Aviso de Marca Registrada'}</span>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
                {isEn ? 'Website' : 'Sitio Web'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
                <span>{isEn ? 'Accessibility' : 'Accesibilidad'}</span>
                <span>{isEn ? 'Digital Accessibility' : 'Accesibilidad Digital'}</span>
                <span>{isEn ? 'Privacy Statement' : 'Declaración de Privacidad'}</span>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
                {isEn ? 'Get In Touch' : 'Contacto'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: '#9ca3af' }}>
                <span>{isEn ? 'Contact Harvard' : 'Contactar a Harvard'}</span>
                <span>{isEn ? 'Maps & Directions' : 'Mapas y Direcciones'}</span>
                <span>{isEn ? 'Jobs' : 'Empleos'}</span>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <HarvardFooterLogo />
          </div>

          <div style={{
            borderTop: '1px solid #222222',
            paddingTop: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.8125rem',
            color: '#6b7280'
          }}>
            <span>
              {isEn
                ? 'Copyright © 2026 The President and Fellows of Harvard College'
                : 'Copyright © 2026 Presidente y Miembros de Harvard College'}
            </span>
            <div style={{ display: 'flex', gap: '1.5rem', color: '#9ca3af', fontWeight: 500 }}>
              <span>Instagram</span>
              <span>TikTok</span>
              <span>LinkedIn</span>
              <span>Facebook</span>
              <span>YouTube</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
