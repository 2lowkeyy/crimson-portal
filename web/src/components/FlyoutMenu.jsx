import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HarvardShield } from './CrimsonIcons';

export const FlyoutMenu = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  // Initial state is null: when first opened, nothing is selected and right side is empty (Screenshot 1)
  const [activeTab, setActiveTab] = useState(null);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
      setActiveTab(null);
    }, 320);
  };

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setActiveTab(null); // Reset to blank right side on each fresh open
      setIsClosing(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close on Escape key press with smooth slide up animation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isClosing) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isClosing]);

  if (!isOpen && !isClosing) return null;

  const sections = {
    academics: {
      key: 'academics',
      label: isEn ? 'Academics' : 'Académico',
      header: isEn ? 'Academics →' : 'Académico →',
      description: isEn
        ? 'Learning at Harvard can happen for every type of learner, at any phase of life.'
        : 'El aprendizaje en Harvard está disponible para todo tipo de estudiante, en cualquier etapa de su vida.',
      bg: null,
      action: () => onNavigate('courses', 'courses'),
      links: [
        { label: isEn ? 'Degree Programs >' : 'Programas de Grado >', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Professional and Lifelong Learning' : 'Educación Continua y Profesional', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Harvard Online' : 'Harvard en Línea', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Harvard Schools >' : 'Facultades y Escuelas >', action: () => onNavigate('courses', 'courses') }
      ]
    },
    campus: {
      key: 'campus',
      label: 'Campus',
      header: isEn ? "Harvard's Campus →" : 'Campus de Harvard →',
      description: isEn
        ? 'Get tickets to our next game, hours and locations for our libraries and museums, and information about your next career move.'
        : 'Consulta ubicaciones y horarios de nuestras aulas, bibliotecas y museos, eventos deportivos y servicios del campus.',
      bg: process.env.PUBLIC_URL + '/images/menu/menu-campus.jpg',
      action: () => onNavigate('courses', 'courses'),
      links: [
        { label: isEn ? 'Libraries >' : 'Bibliotecas >', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Museums >' : 'Museos >', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Athletics' : 'Atletismo', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Work at Harvard' : 'Trabajar en Harvard', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Belonging' : 'Comunidad', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Events' : 'Eventos', action: () => onNavigate('courses', 'courses') },
        { label: isEn ? 'Commencement' : 'Graduación', action: () => onNavigate('courses', 'courses') }
      ]
    },
    'in-focus': {
      key: 'in-focus',
      label: isEn ? 'In Focus' : 'En Foco',
      header: isEn ? 'In Focus →' : 'En Foco →',
      description: isEn
        ? "Explore a curated examination of Harvard's research, scholarly work, and community. Recent topics include:"
        : 'Explora un análisis detallado de la investigación, el trabajo académico y la comunidad de Harvard. Temas recientes:',
      bg: process.env.PUBLIC_URL + '/images/menu/menu-in-focus.jpg',
      action: () => onNavigate('home'),
      links: [
        { label: isEn ? 'Neurobiology >' : 'Neurobiología >', action: () => onNavigate('home') },
        { label: isEn ? 'Harvard and the Military >' : 'Harvard y las Fuerzas Armadas >', action: () => onNavigate('home') },
        { label: isEn ? 'Harvard in the World >' : 'Harvard en el Mundo >', action: () => onNavigate('home') }
      ]
    },
    visit: {
      key: 'visit',
      label: isEn ? 'Visit' : 'Visitar',
      header: isEn ? 'Visit Harvard →' : 'Visitar Harvard →',
      description: isEn
        ? 'Ideas and assistance for your trip to our campus.'
        : 'Ideas y asistencia para planificar tu visita a nuestro campus.',
      bg: process.env.PUBLIC_URL + '/images/menu/menu-visit.jpg',
      action: () => onNavigate('courses'),
      links: [
        { label: isEn ? 'Tours' : 'Recorridos', action: () => onNavigate('courses') },
        { label: isEn ? 'Maps and Directions' : 'Mapas y Direcciones', action: () => onNavigate('courses') },
        { label: isEn ? 'Tour Providers' : 'Guías de Recorrido', action: () => onNavigate('courses') }
      ]
    },
    about: {
      key: 'about',
      label: isEn ? 'About' : 'Acerca de',
      header: isEn ? 'About Harvard →' : 'Acerca de Harvard →',
      description: isEn
        ? 'Learn how Harvard is structured, explore our long history, and discover our extended community.'
        : 'Conoce cómo está estructurada Harvard, explora nuestra historia y descubre nuestra comunidad.',
      bg: process.env.PUBLIC_URL + '/images/menu/menu-about.jpg',
      action: () => onNavigate('home'),
      links: [
        { label: isEn ? 'History of Harvard >' : 'Historia de Harvard >', action: () => onNavigate('home') },
        { label: isEn ? 'Leadership and Governance >' : 'Liderazgo y Gobernanza >', action: () => onNavigate('home') },
        { label: isEn ? 'University Professorships' : 'Cátedras Universitarias', action: () => onNavigate('home') },
        { label: isEn ? 'Endowment' : 'Fondo Patrimonial', action: () => onNavigate('home') },
        { label: isEn ? 'Harvard in the Community' : 'Harvard en la Comunidad', action: () => onNavigate('home') },
        { label: isEn ? 'Harvard in the World' : 'Harvard en el Mundo', action: () => onNavigate('home') }
      ]
    },
    news: {
      key: 'news',
      label: isEn ? 'News' : 'Noticias',
      header: 'The Harvard Gazette →',
      description: isEn
        ? 'Official news from Harvard University about science, medicine, art, campus life, University issues, and broader national and global concerns.'
        : 'Noticias oficiales de Harvard sobre ciencia, medicina, arte, vida en el campus y temas globales.',
      bg: process.env.PUBLIC_URL + '/images/menu/menu-news.jpg',
      action: () => onNavigate('home'),
      links: [
        { label: isEn ? 'Trending News Stories >' : 'Noticias Destacadas >', action: () => onNavigate('home') },
        { label: isEn ? 'Sign up for the Daily Gazette' : 'Suscribirse al Daily Gazette', action: () => onNavigate('home') }
      ]
    }
  };

  const quickLinks = [
    { label: isEn ? 'A to Z index' : 'Índice A-Z', action: () => onNavigate('courses') },
    { label: isEn ? 'Find a person' : 'Buscar persona', action: () => onNavigate('courses') },
    { label: isEn ? 'Events' : 'Eventos', action: () => onNavigate('courses') },
    { label: isEn ? 'Media Relations' : 'Prensa', action: () => {} },
    { label: isEn ? 'Alumni' : 'Exalumnos', action: () => {} },
    { label: isEn ? 'Give Now' : 'Donar', action: () => {} },
    { label: isEn ? 'Emergency' : 'Emergencias', action: () => {} }
  ];

  const currentSection = activeTab ? sections[activeTab] : null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: '#0a0a0a',
      color: '#ffffff',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      overflow: 'hidden',
      animation: isClosing
        ? 'menuSlideUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        : 'menuSlideDown 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards'
    }}>
      {/* Dynamic Background Image Layers with Cross-Fade Transitions (Only active when section clicked) */}
      {Object.values(sections).map(sec => {
        if (!sec.bg) return null;
        const isActive = activeTab === sec.key;
        return (
          <div
            key={sec.key}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${sec.bg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: isActive ? 1 : 0,
              transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
              pointerEvents: 'none',
              zIndex: 1
            }}
          />
        );
      })}

      {/* Dark Vignette / Contrast Scrim Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: activeTab
          ? 'linear-gradient(to right, rgba(10, 10, 10, 0.94) 0%, rgba(10, 10, 10, 0.72) 45%, rgba(10, 10, 10, 0.9) 100%)'
          : '#0a0a0a',
        backdropFilter: 'blur(2px)',
        pointerEvents: 'none',
        zIndex: 2,
        transition: 'background 0.35s ease'
      }} />

      {/* Main Content Container */}
      <div style={{
        position: 'relative',
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        padding: '2rem 4rem 1.75rem 4rem',
        boxSizing: 'border-box'
      }}>
        {/* Top Header: Brand Left, Close Right */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%'
        }}>
          {/* Harvard Brand */}
          <div
            onClick={() => { onNavigate('home'); handleClose(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <HarvardShield size={34} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1.05rem',
                letterSpacing: '0.12em',
                fontFamily: 'Playfair Display, Georgia, serif',
                lineHeight: 1.1
              }}>
                HARVARD
              </span>
              <span style={{
                color: '#ffffff',
                fontWeight: 400,
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                fontFamily: 'Playfair Display, Georgia, serif',
                lineHeight: 1.2
              }}>
                UNIVERSITY
              </span>
            </div>
          </div>

          {/* Close Button with Exit Animation */}
          <button
            onClick={handleClose}
            className="close-btn-hover"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.9375rem',
              fontWeight: 500,
              cursor: 'pointer',
              padding: '6px 12px'
            }}
          >
            <span>{isEn ? 'Close' : 'Cerrar'}</span>
            <span
              className="close-icon"
              style={{
                fontSize: '0.875rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.4)',
                transition: 'all 0.25s ease'
              }}
            >
              ✕
            </span>
          </button>
        </div>

        {/* Center: Two-Column Menu Body (Screenshots 1 & 2) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 440px) 1fr',
          gap: '4rem',
          alignItems: 'center',
          margin: 'auto 0',
          width: '100%',
          maxWidth: '1280px'
        }}>
          {/* Left Column: Big Serif Section Titles */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            {Object.values(sections).map((sec) => {
              const isSelected = activeTab === sec.key;
              const hasSelection = activeTab !== null;
              return (
                <button
                  key={sec.key}
                  onClick={() => {
                    // Only on CLICK does the right pane open and underline apply (Screenshot 2)
                    if (isSelected) {
                      sec.action();
                      handleClose();
                    } else {
                      setActiveTab(sec.key);
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: '2px 0 6px 0',
                    color: (!hasSelection || isSelected) ? '#ffffff' : '#9ca3af',
                    opacity: (!hasSelection || isSelected) ? 1 : 0.55,
                    fontFamily: 'Playfair Display, Georgia, serif',
                    fontSize: 'clamp(2.75rem, 4.5vw, 4rem)',
                    fontWeight: 400,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.15,
                    cursor: 'pointer',
                    textAlign: 'left',
                    borderBottom: isSelected ? '2px solid #ffffff' : '2px solid transparent',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    transform: isSelected ? 'translateX(4px)' : 'none'
                  }}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>

          {/* Right Column: ONLY rendered when user clicks an option (Screenshot 2) */}
          {currentSection && (
            <div
              key={currentSection.key}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                animation: 'submenuSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                maxWidth: '520px'
              }}
            >
              {/* Submenu Title with Arrow */}
              <button
                onClick={() => {
                  currentSection.action();
                  handleClose();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#ffffff',
                  fontFamily: 'Playfair Display, Georgia, serif',
                  fontSize: '1.5rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '1rem',
                  textDecoration: 'none'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                <span>{currentSection.header}</span>
              </button>

              {/* Description */}
              <p style={{
                fontSize: '1rem',
                lineHeight: 1.6,
                color: '#d1d5db',
                margin: '0 0 2rem 0',
                fontFamily: 'Inter, sans-serif'
              }}>
                {currentSection.description}
              </p>

              {/* Links List */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                width: '100%'
              }}>
                {currentSection.links.map((link, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      link.action();
                      handleClose();
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#ffffff',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'color 0.15s ease, transform 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.textDecoration = 'underline';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.textDecoration = 'none';
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Quick Links Bar (Screenshot 1 & 2) */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.14)',
          paddingTop: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          fontSize: '0.8125rem',
          color: '#9ca3af'
        }}>
          <span style={{ fontWeight: 600, color: '#9ca3af' }}>
            {isEn ? 'Quick Links >' : 'Enlaces Rápidos >'}
          </span>
          {quickLinks.map((link, idx) => (
            <React.Fragment key={link.label}>
              <button
                onClick={() => {
                  link.action();
                  handleClose();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  transition: 'text-decoration 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                {link.label}
              </button>
              {idx < quickLinks.length - 1 && (
                <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
