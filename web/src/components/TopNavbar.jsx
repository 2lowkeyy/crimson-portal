import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  MyHarvardLogo,
  IconLightbulb,
  IconUser,
  IconChevronDown,
  IconLogOut,
  IconCalendar
} from './CrimsonIcons';

export const TopNavbar = ({
  user,
  currentSubTab,
  onNavigate,
  onSubTabChange,
  onOpenLogin,
  onOpenRegistration,
  onOpenProbusPopup,
  onSwitchRole,
  onUpdateAvatar,
  onLogout,
  cartCount = 0,
  cartCourses = [],
  savedCourses = [],
  enrolledCourses = [],
  onToggleCart,
  onToggleSave,
  onEnrollFromCart
}) => {
  const { lang, toggleLang } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  // 'launcher' | 'schedule' | 'saved' | 'cart' | null
  const [activeOverlay, setActiveOverlay] = useState(null);
  const [selectedForEnroll, setSelectedForEnroll] = useState([]);
  const [enrollSuccessMsg, setEnrollSuccessMsg] = useState('');

  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  const isEn = lang === 'en';
  const allDaysList = ['SU', 'M', 'T', 'W', 'TH', 'F', 'S'];

  useEffect(() => {
    setSelectedForEnroll(cartCourses.map(c => c.code));
  }, [cartCourses]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
        setTipsOpen(false);
        if (activeOverlay === 'launcher') {
          setActiveOverlay(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeOverlay]);

  const handleFileChange = (e) => {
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

  const getRoleTabLabel = () => {
    if (!user) return '';
    if (user.role === 'professor') {
      return isEn ? 'Teaching & Advising' : 'Docencia';
    }
    if (user.role === 'admin') {
      return isEn ? 'Admin' : 'Administración';
    }
    return isEn ? 'Student Home' : 'Inicio Estudiante';
  };

  const getInitials = () => {
    if (!user) return 'JH';
    if (user.initials) return user.initials;
    const f = user.nombres ? user.nombres[0] : 'C';
    const l = user.apellidos ? user.apellidos[0] : 'R';
    return `${f}${l}`.toUpperCase();
  };

  const toggleEnrollCheckbox = (code) => {
    setSelectedForEnroll(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const handleConfirmEnroll = () => {
    if (!selectedForEnroll.length) return;
    onEnrollFromCart?.(selectedForEnroll);
    setEnrollSuccessMsg(
      isEn
        ? `Successfully enrolled in ${selectedForEnroll.join(', ')}.`
        : `Inscripción completada en ${selectedForEnroll.join(', ')}.`
    );
    setTimeout(() => {
      setEnrollSuccessMsg('');
      setActiveOverlay(null);
      onSubTabChange?.('portal');
    }, 900);
  };

  const isPortalActive = user && currentSubTab !== 'courses';
  const isCourseSearchActive = !user || currentSubTab === 'courses';

  return (
    <>
      <header style={{
        background: '#1c1c1c',
        borderBottom: '1px solid #2d2d2d',
        height: '56px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        padding: '0 1.75rem'
      }}>
        {/* Hidden File Input for Profile Photo Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Left: my.HARVARD Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <MyHarvardLogo
            onClick={() => {
              if (user) {
                onSubTabChange?.('portal');
              } else {
                onNavigate('courses', 'courses');
              }
            }}
          />
        </div>

        {/* Center: Official my.Harvard Post-Login Pill Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          {user && (
            <>
              <button
                type="button"
                onClick={() => onSubTabChange?.('portal')}
                style={{
                  background: isPortalActive ? '#333333' : 'transparent',
                  color: isPortalActive ? '#ffffff' : '#d1d5db',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 16px',
                  fontSize: '0.84rem',
                  fontWeight: isPortalActive ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {getRoleTabLabel()}
              </button>

              <button
                type="button"
                onClick={() => onSubTabChange?.('courses')}
                style={{
                  background: isCourseSearchActive ? '#333333' : 'transparent',
                  color: isCourseSearchActive ? '#ffffff' : '#d1d5db',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 16px',
                  fontSize: '0.84rem',
                  fontWeight: isCourseSearchActive ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {isEn ? 'Course Search' : 'Buscar Cursos'}
              </button>
            </>
          )}
        </div>

        {/* Right Controls */}
        <div
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem' }}
          ref={dropdownRef}
        >
          {/* Language Switcher (EN / ES) */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#262626',
            border: '1px solid #383838',
            borderRadius: '4px',
            padding: '2px',
            marginRight: '4px'
          }}>
            <button
              type="button"
              onClick={() => toggleLang('en')}
              style={{
                background: isEn ? '#A41034' : 'transparent',
                color: isEn ? '#ffffff' : '#9ca3af',
                border: 'none',
                borderRadius: '3px',
                padding: '3px 7px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => toggleLang('es')}
              style={{
                background: !isEn ? '#A41034' : 'transparent',
                color: !isEn ? '#ffffff' : '#9ca3af',
                border: 'none',
                borderRadius: '3px',
                padding: '3px 7px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              ES
            </button>
          </div>

          {/* Help / Lightbulb */}
          <button
            onClick={() => {
              setTipsOpen(!tipsOpen);
              setDropdownOpen(false);
              setActiveOverlay(null);
            }}
            title={isEn ? 'my.Harvard Help' : 'Ayuda de my.Harvard'}
            style={{
              background: 'transparent',
              border: 'none',
              color: tipsOpen ? '#ffffff' : '#9ca3af',
              padding: '6px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <IconLightbulb size={18} />
          </button>

          {tipsOpen && (
            <div style={{
              position: 'absolute',
              top: '52px',
              right: user ? '180px' : '110px',
              width: '290px',
              background: '#ffffff',
              borderRadius: '8px',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2), 0 8px 10px -6px rgba(0,0,0,0.1)',
              border: '1px solid #e5e7eb',
              padding: '1rem 1.15rem',
              zIndex: 110,
              fontSize: '0.8125rem',
              color: '#374151'
            }}>
              <p style={{ fontWeight: 600, color: '#111827', marginBottom: '0.4rem' }}>
                {isEn ? 'my.Harvard Quick Guide' : 'Guía Rápida de my.Harvard'}
              </p>
              <p style={{ margin: '0 0 0.65rem 0', lineHeight: 1.5, color: '#4b5563' }}>
                {isEn
                  ? 'Browse the course catalog or sign in with your account to access Student, Teaching & Advising, or Admin portals.'
                  : 'Explora el catálogo de cursos o inicia sesión para acceder a los portales de Estudiante, Maestro o Administrador.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTipsOpen(false);
                  onNavigate('home');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#A51C30',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {isEn ? 'Visit www.harvard.edu →' : 'Visitar www.harvard.edu →'}
              </button>
            </div>
          )}

          {/* Authenticated Toolbar Icons */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', position: 'relative' }}>
              {/* 1. 9-Dots App Grid Icon (Quick Module Launcher) */}
              <button
                type="button"
                onClick={() => {
                  setTipsOpen(false);
                  setDropdownOpen(false);
                  setActiveOverlay(activeOverlay === 'launcher' ? null : 'launcher');
                }}
                title={isEn ? 'Portal Modules' : 'Módulos del Portal'}
                style={{
                  background: activeOverlay === 'launcher' ? '#333333' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: activeOverlay === 'launcher' ? '#ffffff' : '#9ca3af',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <circle cx="3" cy="3" r="1.4" />
                  <circle cx="8" cy="3" r="1.4" />
                  <circle cx="13" cy="3" r="1.4" />
                  <circle cx="3" cy="8" r="1.4" />
                  <circle cx="8" cy="8" r="1.4" />
                  <circle cx="13" cy="8" r="1.4" />
                  <circle cx="3" cy="13" r="1.4" />
                  <circle cx="8" cy="13" r="1.4" />
                  <circle cx="13" cy="13" r="1.4" />
                </svg>
              </button>

              {activeOverlay === 'launcher' && (
                <div style={{
                  position: 'absolute',
                  top: '44px',
                  right: '40px',
                  width: '280px',
                  background: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.22), 0 4px 10px rgba(0,0,0,0.1)',
                  border: '1px solid #e5e7eb',
                  padding: '0.85rem',
                  zIndex: 140
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem', padding: '0 4px' }}>
                    {isEn ? 'my.Harvard Applications' : 'Aplicaciones my.Harvard'}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    {[
                      { label: isEn ? 'Student Home' : 'Inicio Estudiante', tab: 'portal' },
                      { label: isEn ? 'Course Search' : 'Buscar Cursos', tab: 'courses' },
                      { label: isEn ? 'Classrooms Map' : 'Aulas y Mapa', tab: 'locator' },
                      { label: isEn ? 'Crimson AI' : 'Asesoría IA', tab: 'assistant' },
                      { label: isEn ? 'Grade History' : 'Historial Notas', tab: 'academic' },
                      { label: isEn ? 'Crimson Cart' : 'Carrito Crimson', action: () => setActiveOverlay('cart') }
                    ].map((mod, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (mod.action) {
                            mod.action();
                          } else {
                            setActiveOverlay(null);
                            onSubTabChange?.(mod.tab);
                          }
                        }}
                        style={{
                          padding: '0.6rem 0.65rem',
                          borderRadius: '6px',
                          border: '1px solid #e5e7eb',
                          background: '#f9fafb',
                          color: '#111827',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          textAlign: 'left',
                          cursor: 'pointer'
                        }}
                      >
                        {mod.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Calendar / Course Schedule Icon */}
              <button
                type="button"
                onClick={() => {
                  setTipsOpen(false);
                  setDropdownOpen(false);
                  setActiveOverlay('schedule');
                }}
                title={isEn ? 'Course Schedule' : 'Horario de Clases'}
                style={{
                  background: activeOverlay === 'schedule' ? '#333333' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: activeOverlay === 'schedule' ? '#ffffff' : '#9ca3af',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <IconCalendar size={16} color={activeOverlay === 'schedule' ? '#ffffff' : '#9ca3af'} />
              </button>

              {/* 3. Heart / Saved Courses Icon */}
              <button
                type="button"
                onClick={() => {
                  setTipsOpen(false);
                  setDropdownOpen(false);
                  setActiveOverlay('saved');
                }}
                title={isEn ? 'Saved Courses' : 'Cursos Guardados'}
                style={{
                  background: activeOverlay === 'saved' ? '#333333' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: activeOverlay === 'saved' ? '#ffffff' : '#9ca3af',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {savedCourses.length > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '3px',
                    right: '3px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#A41034'
                  }} />
                )}
              </button>

              {/* 4. Crimson Cart Outline SVG Icon with Badge */}
              <button
                type="button"
                onClick={() => {
                  setTipsOpen(false);
                  setDropdownOpen(false);
                  setActiveOverlay('cart');
                }}
                title={isEn ? 'Crimson Cart' : 'Carrito Crimson'}
                style={{
                  background: activeOverlay === 'cart' ? '#333333' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: activeOverlay === 'cart' ? '#ffffff' : '#9ca3af',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative'
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {cartCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    minWidth: '14px',
                    height: '14px',
                    padding: '0 3px',
                    borderRadius: '9999px',
                    background: '#A41034',
                    color: '#ffffff',
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {cartCount}
                  </span>
                )}
              </button>

              {/* 5. Circular User Avatar */}
              <div style={{ position: 'relative', marginLeft: '4px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(!dropdownOpen);
                    setTipsOpen(false);
                    setActiveOverlay(null);
                  }}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: '#2f2f2f',
                    border: dropdownOpen ? '1.5px solid #ffffff' : '1px solid #404040',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    padding: 0,
                    transition: 'all 0.15s ease'
                  }}
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.nombres}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    getInitials()
                  )}
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '44px',
                    right: 0,
                    width: '285px',
                    background: '#ffffff',
                    borderRadius: '8px',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.22), 0 4px 10px rgba(0,0,0,0.1)',
                    border: '1px solid #e5e7eb',
                    padding: '1rem',
                    zIndex: 130,
                    color: '#111827'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid #e5e7eb',
                      marginBottom: '0.75rem'
                    }}>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        title={isEn ? 'Click avatar to change photo' : 'Haz clic en el avatar para cambiar foto'}
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          background: '#f3f4f6',
                          border: '1px solid #d1d5db',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          flexShrink: 0,
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: '#374151'
                        }}
                      >
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={user.nombres}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          getInitials()
                        )}
                      </div>

                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#111827' }}>
                          {user.nombres} {user.apellidos}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '2px' }}>
                          HUID: {user.matricula}
                        </div>
                      </div>
                    </div>

                    {/* Quick Role Switcher */}
                    {onSwitchRole && (
                      <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid #e5e7eb', marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>
                          {isEn ? 'Switch View Role' : 'Cambiar Rol de Vista'}
                        </div>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {[
                            { key: 'student', label: isEn ? 'Student' : 'Estudiante' },
                            { key: 'professor', label: isEn ? 'Professor' : 'Maestro' },
                            { key: 'admin', label: isEn ? 'Admin' : 'Admin' }
                          ].map(r => {
                            const active = (user.role || 'student') === r.key;
                            return (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() => {
                                  onSwitchRole(r.key);
                                  setDropdownOpen(false);
                                }}
                                style={{
                                  flex: 1,
                                  padding: '5px 6px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  borderRadius: '4px',
                                  border: active ? '1px solid #A41034' : '1px solid #d1d5db',
                                  background: active ? '#A41034' : '#ffffff',
                                  color: active ? '#ffffff' : '#374151',
                                  cursor: 'pointer'
                                }}
                              >
                                {r.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onLogout();
                      }}
                      style={{
                        width: '100%',
                        background: '#f9fafb',
                        border: '1px solid #d1d5db',
                        color: '#374151',
                        padding: '0.5rem 0.75rem',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <IconLogOut size={14} />
                      <span>{isEn ? 'Sign Out' : 'Cerrar Sesión'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  padding: '6px 10px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                <IconUser size={16} color="#d1d5db" />
                <span>{isEn ? 'Sign In' : 'Iniciar Sesión'}</span>
                <IconChevronDown size={14} color="#d1d5db" />
              </button>

              {dropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '46px',
                  right: 0,
                  width: '320px',
                  background: '#ffffff',
                  borderRadius: '6px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.2), 0 4px 10px rgba(0,0,0,0.1)',
                  border: '1px solid #e5e7eb',
                  padding: '1.25rem',
                  zIndex: 120
                }}>
                  <h3 style={{
                    fontSize: '0.9375rem',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '0.5rem'
                  }}>
                    {isEn ? 'Harvard Account Sign In' : 'Inicio de Sesión Harvard'}
                  </h3>

                  <p style={{
                    fontSize: '0.75rem',
                    lineHeight: '1.45',
                    color: '#4b5563',
                    marginBottom: '1rem'
                  }}>
                    {isEn
                      ? 'Sign in with your HarvardKey to access my.Harvard Student, Teaching/Advising, Delegate, Harvard Chan, Admissions, and Admin.'
                      : 'Inicia sesión con tu cuenta HarvardKey para acceder a my.Harvard Estudiante, Docencia/Asesoría, Admisiones y Administración.'}
                  </p>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenLogin();
                    }}
                    className="btn-crimson"
                    style={{
                      width: '100%',
                      padding: '0.625rem 1rem',
                      fontSize: '0.875rem',
                      borderRadius: '4px',
                      fontWeight: 600,
                      textAlign: 'center',
                      marginBottom: '0.55rem'
                    }}
                  >
                    {isEn ? 'Sign In' : 'Iniciar Sesión'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      if (onOpenProbusPopup) {
                        onOpenProbusPopup();
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '0.55rem 1rem',
                      fontSize: '0.8125rem',
                      borderRadius: '4px',
                      fontWeight: 600,
                      textAlign: 'center',
                      background: '#ffffff',
                      color: '#111827',
                      border: '1px solid #d1d5db',
                      cursor: 'pointer',
                      marginBottom: '1.15rem'
                    }}
                  >
                    {isEn ? 'Sign in with Probus' : 'Iniciar sesión con Probus'}
                  </button>

                  <div style={{
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: '0.875rem'
                  }}>
                    <div style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#111827',
                      marginBottom: '0.25rem'
                    }}>
                      {isEn ? 'Brown, MGH, & Tufts Students' : 'Estudiantes de Brown, MGH y Tufts'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#4b5563', lineHeight: '1.4' }}>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenRegistration();
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: '#A51C30',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}
                      >
                        {isEn ? 'Register for access' : 'Solicitar acceso'}
                      </button>
                      {isEn
                        ? ' to participate in Harvard cross-registration.'
                        : ' para participar en el registro cruzado de Harvard.'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ============================================================
          MODAL 1: CRIMSON CART — SELECT CLASSES MODAL (Exact Replica of media_1795376786734_a69a8c67.png)
         ============================================================ */}
      {activeOverlay === 'cart' && (
        <div
          onClick={() => setActiveOverlay(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(2px)',
            zIndex: 999,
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
              maxWidth: '760px',
              width: '100%',
              padding: '1.85rem 2rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e5e7eb',
              maxHeight: '88vh',
              overflowY: 'auto'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', margin: '0 0 4px 0' }}>
                  {isEn ? 'Select Classes — Crimson Cart' : 'Seleccionar Clases — Crimson Cart'}
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#4b5563', margin: 0 }}>
                  {isEn
                    ? 'Please choose at least 1 and no more than 4 classes from the list to enroll.'
                    : 'Selecciona entre 1 y 4 asignaturas de tu carrito para confirmar tu inscripción.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.35rem',
                  color: '#6b7280',
                  cursor: 'pointer',
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>

            {enrollSuccessMsg && (
              <div style={{
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                fontSize: '0.84rem',
                fontWeight: 600,
                marginBottom: '1rem'
              }}>
                {enrollSuccessMsg}
              </div>
            )}

            {/* Cart Items List */}
            {cartCourses.length === 0 ? (
              <div style={{
                padding: '2.5rem 1.5rem',
                textAlign: 'center',
                background: '#f9fafb',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                marginBottom: '1.5rem'
              }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#111827', marginBottom: '6px' }}>
                  {isEn ? 'Your Crimson Cart is currently empty' : 'Tu Crimson Cart está vacío actualmente'}
                </div>
                <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: '0 0 1.15rem 0' }}>
                  {isEn
                    ? 'Browse the Course Search catalog and click "Add to Crimson Cart" on any class you wish to take.'
                    : 'Explora el Catálogo de Cursos y haz clic en "Añadir al Carrito" en las asignaturas que desees cursar.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveOverlay(null);
                    onSubTabChange?.('courses');
                  }}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#A41034',
                    color: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Browse Course Search ›' : 'Explorar Catálogo de Cursos ›'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                {cartCourses.map(course => {
                  const isChecked = selectedForEnroll.includes(course.code);
                  return (
                    <div
                      key={course.code}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleEnrollCheckbox(course.code)}
                        style={{
                          width: '18px',
                          height: '18px',
                          marginTop: '18px',
                          accentColor: '#A41034',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                      />

                      <div style={{
                        flex: 1,
                        borderRadius: '10px',
                        border: isChecked ? '1.5px solid #d1d5db' : '1px solid #e5e7eb',
                        padding: '1.15rem 1.35rem',
                        background: '#ffffff'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '8px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.96rem', fontWeight: 700, color: '#111827' }}>
                              {isEn ? course.titleEn : course.titleEs}
                            </span>
                            <span style={{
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
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#fdf2f4',
                              color: '#A41034',
                              fontSize: '0.72rem',
                              fontWeight: 600
                            }}>
                              {isEn ? `Capacity: ${course.capacity || 60}` : `Cupo: ${course.capacity || 60}`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleCart?.(course.code)}
                            title={isEn ? 'Remove from Crimson Cart' : 'Quitar del Carrito'}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9ca3af',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            {isEn ? 'Remove' : 'Quitar'}
                          </button>
                        </div>

                        {/* Instructor & School Row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#4b5563', marginBottom: '0.75rem' }}>
                          <span style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: '#f3f4f6',
                            color: '#111827',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {course.initials}
                          </span>
                          <span>{course.instructor}</span>
                          <span>·</span>
                          <span>Harvard ({course.school})</span>
                          <span>·</span>
                          <span>{isEn ? 'Spring Registration' : 'Inscripción Activa'}</span>
                        </div>

                        {/* Bottom Metadata Grid */}
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1.3fr 1fr',
                          gap: '0.75rem',
                          alignItems: 'center',
                          fontSize: '0.78rem',
                          color: '#4b5563'
                        }}>
                          <div>
                            <div>{isEn ? course.termEn : course.termEs}</div>
                            <div style={{ marginTop: '3px', color: '#6b7280' }}>Jan. 26 - Apr. 29</div>
                          </div>

                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                              {allDaysList.map(d => {
                                const activeDay = course.days?.includes(d);
                                return (
                                  <span
                                    key={d}
                                    style={{
                                      width: '21px',
                                      height: '21px',
                                      borderRadius: '50%',
                                      border: activeDay ? '1.5px solid #111827' : '1px solid #e5e7eb',
                                      color: activeDay ? '#111827' : '#9ca3af',
                                      fontWeight: activeDay ? 700 : 400,
                                      fontSize: '0.62rem',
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
                          </div>

                          <div style={{ textAlign: 'right', color: '#374151', fontWeight: 500 }}>
                            {course.location}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Modal Footer Controls */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{
                  padding: '0.55rem 1.25rem',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>

              {cartCourses.length > 0 && (
                <button
                  type="button"
                  disabled={selectedForEnroll.length === 0}
                  onClick={handleConfirmEnroll}
                  style={{
                    padding: '0.55rem 1.35rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#A41034',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: selectedForEnroll.length === 0 ? 'not-allowed' : 'pointer',
                    opacity: selectedForEnroll.length === 0 ? 0.5 : 1
                  }}
                >
                  {isEn ? 'Add' : 'Inscribir'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 2: SAVED COURSES MODAL (Heart Icon)
         ============================================================ */}
      {activeOverlay === 'saved' && (
        <div
          onClick={() => setActiveOverlay(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(2px)',
            zIndex: 999,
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
              maxWidth: '640px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Saved Courses' : 'Cursos Guardados'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {savedCourses.length === 0 ? (
              <div style={{
                padding: '2rem 1.25rem',
                textAlign: 'center',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                marginBottom: '1.25rem',
                fontSize: '0.84rem',
                color: '#6b7280'
              }}>
                {isEn
                  ? 'You have not saved any courses yet. Click the heart button on any course in Course Search to bookmark it.'
                  : 'Aún no tienes cursos guardados. Haz clic en el botón de corazón en cualquier asignatura del catálogo para guardarla.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
                {savedCourses.map(c => (
                  <div
                    key={c.code}
                    style={{
                      padding: '1rem 1.25rem',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                        <strong style={{ fontSize: '0.92rem', color: '#111827' }}>
                          {isEn ? c.titleEn : c.titleEs}
                        </strong>
                        <span style={{ padding: '2px 7px', borderRadius: '4px', background: '#f3f4f6', fontSize: '0.72rem', fontWeight: 600 }}>
                          {c.code}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                        {c.instructor} · {c.time} · {c.location}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          onToggleCart?.(c.code);
                          onToggleSave?.(c.code);
                          setActiveOverlay('cart');
                        }}
                        style={{
                          padding: '0.45rem 0.85rem',
                          borderRadius: '5px',
                          border: 'none',
                          background: '#A41034',
                          color: '#ffffff',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {isEn ? 'Move to Crimson Cart' : 'Mover al Carrito'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave?.(c.code)}
                        style={{
                          padding: '0.45rem 0.75rem',
                          borderRadius: '5px',
                          border: '1px solid #d1d5db',
                          background: '#ffffff',
                          color: '#374151',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {isEn ? 'Remove' : 'Quitar'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{
                  padding: '0.5rem 1.2rem',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Close' : 'Cerrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 3: WEEKLY COURSE SCHEDULE MODAL (Calendar Icon)
         ============================================================ */}
      {activeOverlay === 'schedule' && (
        <div
          onClick={() => setActiveOverlay(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(2px)',
            zIndex: 999,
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
              maxWidth: '720px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#111827', margin: '0 0 2px 0' }}>
                  {isEn ? 'Weekly Course Schedule — Term 2026-C3' : 'Horario Semanal de Clases — Periodo 2026-C3'}
                </h2>
                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  {isEn
                    ? `${enrolledCourses.length} Enrolled · ${cartCourses.length} in Crimson Cart`
                    : `${enrolledCourses.length} Inscritas · ${cartCourses.length} en Crimson Cart`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {enrolledCourses.map(c => (
                <div
                  key={c.id || c.code}
                  style={{
                    padding: '0.9rem 1.15rem',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    borderLeft: '4px solid #A41034',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '0.9rem', color: '#A41034' }}>{c.code}</strong>
                      <strong style={{ fontSize: '0.92rem', color: '#111827' }}>{c.title}</strong>
                      <span style={{ padding: '1px 7px', borderRadius: '9999px', background: '#ecfdf5', color: '#065f46', fontSize: '0.7rem', fontWeight: 700 }}>
                        {isEn ? 'Enrolled' : 'Inscrita'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '2px' }}>
                      {c.instructor} · {c.facility}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111827' }}>
                    {(c.days || []).join(', ')} · {c.time}
                  </div>
                </div>
              ))}

              {cartCourses.map(c => (
                <div
                  key={c.code}
                  style={{
                    padding: '0.9rem 1.15rem',
                    borderRadius: '8px',
                    border: '1px dashed #d1d5db',
                    borderLeft: '4px solid #6b7280',
                    background: '#f9fafb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '0.9rem', color: '#374151' }}>{c.code}</strong>
                      <strong style={{ fontSize: '0.92rem', color: '#111827' }}>{isEn ? c.titleEn : c.titleEs}</strong>
                      <span style={{ padding: '1px 7px', borderRadius: '9999px', background: '#fdf2f4', color: '#A41034', fontSize: '0.7rem', fontWeight: 700 }}>
                        {isEn ? 'In Crimson Cart' : 'En Carrito'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '2px' }}>
                      {c.instructor} · {c.location}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}>
                    {(c.days || []).join(', ')} · {c.time}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => setActiveOverlay(null)}
                style={{
                  padding: '0.5rem 1.15rem',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Close' : 'Cerrar'}
              </button>
              <button
                type="button"
                onClick={() => setActiveOverlay('cart')}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#A41034',
                  color: '#ffffff',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Open Crimson Cart ›' : 'Abrir Crimson Cart ›'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
