import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HarvardKeyLogo, IconGear, IconExternalLink } from './CrimsonIcons';

export const SignInPage = ({ onLogin, onBackToSearch, onNavigateToRegistration, onOpenProbusPopup }) => {
  const { lang, setLanguage } = useLanguage();
  const isEn = lang === 'en';

  const [username, setUsername] = useState('2023-0145');
  const [password, setPassword] = useState('harvard2026');
  const [loading, setLoading] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState([]);

  // Interactive support modals: 'forgot' | 'getting-started' | 'accessibility' | 'privacy' | null
  const [activeModal, setActiveModal] = useState(null);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [recoveredAccount, setRecoveredAccount] = useState(null);
  const [recoverySearched, setRecoverySearched] = useState(false);
  const [highContrastInputs, setHighContrastInputs] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('harvard_registered_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRegisteredUsers(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const presetAccounts = [
    {
      role: 'student',
      matricula: '2023-0145',
      nombres: 'Carlos',
      apellidos: 'Ramírez Peña',
      initials: 'CR',
      carrera: 'Ingeniería de Software',
      email: 'carlos.ramirez@my.harvard.edu',
      recintoId: 1,
      recintoNombre: 'Sede Central (Santo Domingo)',
      periodo: '2026-C3'
    },
    {
      role: 'student',
      matricula: '2023-0890',
      nombres: 'Laura',
      apellidos: 'Gómez Méndez',
      initials: 'LG',
      carrera: 'Ingeniería de Sistemas',
      email: 'laura.gomez@my.harvard.edu',
      recintoId: 2,
      recintoNombre: 'Recinto Santiago',
      periodo: '2026-C3'
    },
    {
      role: 'professor',
      matricula: 'PROF-050',
      nombres: 'David J.',
      apellidos: 'Malan',
      initials: 'DM',
      carrera: 'Computer Science',
      departamento: 'School of Engineering and Applied Sciences',
      email: 'malan@harvard.edu',
      recintoId: 1,
      recintoNombre: 'Sede Central (Santo Domingo)',
      periodo: '2026-C3'
    },
    {
      role: 'admin',
      matricula: 'ADMIN-01',
      nombres: 'Elena',
      apellidos: 'Vásquez',
      initials: 'EV',
      carrera: 'Office of the University Registrar',
      email: 'registrar@harvard.edu',
      recintoId: 1,
      recintoNombre: 'Sede Central (Santo Domingo)',
      periodo: '2026-C3'
    }
  ];

  const buildUserFromUsername = (inputUser) => {
    const clean = inputUser.trim().toLowerCase();

    // 1. Check newly registered accounts in localStorage first
    const foundRegistered = registeredUsers.find(
      u =>
        u.matricula?.toLowerCase() === clean ||
        u.email?.toLowerCase() === clean ||
        `${u.nombres} ${u.apellidos}`.toLowerCase() === clean
    );
    if (foundRegistered) {
      return foundRegistered;
    }

    // 2. Check preset role accounts
    if (clean.includes('prof') || clean.includes('malan') || clean.includes('maestro') || clean.includes('docente')) {
      return presetAccounts[2];
    }

    if (clean.includes('admin') || clean.includes('elena') || clean.includes('registro') || clean.includes('registrar')) {
      return presetAccounts[3];
    }

    if (clean === '2023-0890' || clean.includes('laura')) {
      return presetAccounts[1];
    }

    if (clean === '2023-0145' || clean.includes('carlos')) {
      return presetAccounts[0];
    }

    return {
      ...presetAccounts[0],
      matricula: inputUser.trim() || '2023-0145'
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const userObj = buildUserFromUsername(username);
      onLogin(userObj);
      setLoading(false);
    }, 200);
  };

  const handleQuickLogin = (presetUser) => {
    setUsername(presetUser);
    setPassword('harvard2026');
  };

  const handleLookupUsername = (e) => {
    e.preventDefault();
    const q = recoveryInput.trim().toLowerCase();
    setRecoverySearched(true);
    if (!q) {
      setRecoveredAccount(null);
      return;
    }
    const all = [...registeredUsers, ...presetAccounts];
    const match = all.find(
      u =>
        u.email?.toLowerCase().includes(q) ||
        u.matricula?.toLowerCase().includes(q) ||
        u.nombres?.toLowerCase().includes(q) ||
        u.apellidos?.toLowerCase().includes(q)
    );
    setRecoveredAccount(match || presetAccounts[0]);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: '#f3f4f6'
    }}>
      {/* Top Banner */}
      <div style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '0.875rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 10
      }}>
        <div style={{ width: '70px' }} />
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#ffffff',
            border: '2px solid #4b5563',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4b5563',
            marginBottom: '4px'
          }}>
            <IconGear size={18} color="#4b5563" />
          </div>
          <span style={{ fontSize: '0.785rem', color: '#4b5563', fontWeight: 500 }}>
            {isEn ? 'Sign in with your account to access my.Harvard' : 'Inicia sesión con tu cuenta para acceder a my.Harvard'}
          </span>
        </div>

        {/* Language Toggle EN | ES */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: '#f3f4f6',
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '2px'
        }}>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            style={{
              background: isEn ? '#A51C30' : 'transparent',
              color: isEn ? '#ffffff' : '#4b5563',
              border: 'none',
              borderRadius: '3px',
              padding: '3px 8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('es')}
            style={{
              background: !isEn ? '#A51C30' : 'transparent',
              color: !isEn ? '#ffffff' : '#4b5563',
              border: 'none',
              borderRadius: '3px',
              padding: '3px 8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ES
          </button>
        </div>
      </div>

      {/* Main Photographic Backdrop Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        position: 'relative',
        backgroundImage: 'url(/assets/harvard_login_bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(255, 255, 255, 0.45)',
          backdropFilter: 'blur(3px)',
          zIndex: 1
        }} />

        {/* Centered White Login Card */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          border: highContrastInputs ? '2px solid #111827' : '1px solid rgba(0, 0, 0, 0.08)',
          overflow: 'hidden'
        }}>
          {/* Top Brand Banner */}
          <div style={{
            padding: '1.25rem 2rem 1rem',
            textAlign: 'center',
            borderBottom: '1px solid #e5e7eb'
          }}>
            <HarvardKeyLogo />
          </div>

          {/* Form Body */}
          <div style={{ padding: '2rem 2.25rem 2.25rem' }}>
            <h2 style={{
              fontSize: '1.375rem',
              fontWeight: 500,
              color: '#111827',
              marginBottom: '1.5rem',
              letterSpacing: '-0.01em'
            }}>
              {isEn ? 'Sign In' : 'Iniciar Sesión'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '0.4rem'
                }}>
                  {isEn ? 'Username' : 'Usuario o ID'}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={isEn ? 'HarvardKey Username, HUID, or Email' : 'Usuario HarvardKey, HUID o Correo'}
                  style={{
                    width: '100%',
                    padding: '0.625rem 0.75rem',
                    fontSize: '0.9375rem',
                    border: highContrastInputs ? '2px solid #111827' : '1px solid #9ca3af',
                    borderRadius: '4px'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '0.4rem'
                }}>
                  {isEn ? 'Password' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{
                    width: '100%',
                    padding: '0.625rem 0.75rem',
                    fontSize: '0.9375rem',
                    border: highContrastInputs ? '2px solid #111827' : '1px solid #9ca3af',
                    borderRadius: '4px'
                  }}
                />
              </div>

              {/* Role Quick Selectors (Student, Professor, Admin + Newly Registered Users) */}
              <div style={{
                background: '#f9fafb',
                padding: '0.75rem',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                fontSize: '0.75rem',
                color: '#4b5563'
              }}>
                <div style={{ fontWeight: 600, marginBottom: '6px', color: '#111827' }}>
                  {isEn ? 'Select Profile Role:' : 'Seleccionar Rol de Acceso:'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {registeredUsers.slice(0, 2).map(reg => (
                    <button
                      key={reg.matricula}
                      type="button"
                      onClick={() => handleQuickLogin(reg.matricula)}
                      style={{
                        background: username === reg.matricula ? '#fdf2f4' : '#ffffff',
                        border: username === reg.matricula ? '1px solid #A41034' : '1px solid #cbd5e1',
                        borderRadius: '4px',
                        padding: '5px 10px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        color: username === reg.matricula ? '#A41034' : '#1e293b',
                        fontWeight: username === reg.matricula ? 600 : 500,
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{isEn ? `Registered — ${reg.nombres} ${reg.apellidos}` : `Registrado — ${reg.nombres} ${reg.apellidos}`}</span>
                      <span style={{ opacity: 0.75 }}>{reg.matricula}</span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('2023-0145')}
                    style={{
                      background: username === '2023-0145' ? '#fdf2f4' : '#ffffff',
                      border: username === '2023-0145' ? '1px solid #A41034' : '1px solid #cbd5e1',
                      borderRadius: '4px',
                      padding: '5px 10px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      color: username === '2023-0145' ? '#A41034' : '#1e293b',
                      fontWeight: username === '2023-0145' ? 600 : 500,
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span>{isEn ? 'Student — Carlos Ramírez' : 'Estudiante — Carlos Ramírez'}</span>
                    <span style={{ opacity: 0.75 }}>2023-0145</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('PROF-050')}
                    style={{
                      background: username === 'PROF-050' ? '#fdf2f4' : '#ffffff',
                      border: username === 'PROF-050' ? '1px solid #A41034' : '1px solid #cbd5e1',
                      borderRadius: '4px',
                      padding: '5px 10px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      color: username === 'PROF-050' ? '#A41034' : '#1e293b',
                      fontWeight: username === 'PROF-050' ? 600 : 500,
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span>{isEn ? 'Faculty / Professor — David J. Malan' : 'Maestro / Profesor — David J. Malan'}</span>
                    <span style={{ opacity: 0.75 }}>PROF-050</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('ADMIN-01')}
                    style={{
                      background: username === 'ADMIN-01' ? '#fdf2f4' : '#ffffff',
                      border: username === 'ADMIN-01' ? '1px solid #A41034' : '1px solid #cbd5e1',
                      borderRadius: '4px',
                      padding: '5px 10px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      color: username === 'ADMIN-01' ? '#A41034' : '#1e293b',
                      fontWeight: username === 'ADMIN-01' ? 600 : 500,
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span>{isEn ? 'Administrator — Elena Vásquez' : 'Administrador — Elena Vásquez'}</span>
                    <span style={{ opacity: 0.75 }}>ADMIN-01</span>
                  </button>
                </div>
              </div>

              {/* Crimson Next Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-crimson"
                style={{
                  width: '100%',
                  padding: '0.625rem 1rem',
                  fontSize: '0.9375rem',
                  fontWeight: 600,
                  borderRadius: '4px',
                  marginTop: '0.25rem',
                  background: '#A51C30',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading
                  ? (isEn ? 'Authenticating...' : 'Autenticando...')
                  : (isEn ? 'Next' : 'Continuar')}
              </button>

              {/* Sign in with Probus (Google-Style Floating OAuth Popup Wrapper) */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenProbusPopup) {
                    onOpenProbusPopup();
                  }
                }}
                style={{
                  width: '100%',
                  padding: '0.625rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  borderRadius: '4px',
                  background: '#ffffff',
                  color: '#111827',
                  border: '1px solid #d1d5db',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f9fafb';
                  e.currentTarget.style.borderColor = '#A51C30';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
              >
                <span>{isEn ? 'Sign in with Probus' : 'Iniciar sesión con Probus'}</span>
                <IconExternalLink size={13} color="#A51C30" />
              </button>
            </form>

            {/* HarvardKey Support Links (100% Functional) */}
            <div style={{
              marginTop: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.625rem',
              fontSize: '0.8125rem'
            }}>
              <a
                href="#forgot-username"
                onClick={(e) => {
                  e.preventDefault();
                  setRecoveryInput('');
                  setRecoveredAccount(null);
                  setRecoverySearched(false);
                  setActiveModal('forgot');
                }}
                style={{ color: '#A51C30', textDecoration: 'none', fontWeight: 500 }}
              >
                {isEn ? 'Forgot Username?' : '¿Olvidaste tu usuario?'}
              </a>

              <a
                href="#getting-started"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveModal('getting-started');
                }}
                style={{ color: '#A51C30', textDecoration: 'none', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>{isEn ? 'Getting started with HarvardKey' : 'Primeros pasos con HarvardKey'}</span>
                <IconExternalLink size={12} color="#A51C30" />
              </a>

              <a
                href="#digital-accessibility"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveModal('accessibility');
                }}
                style={{ color: '#A51C30', textDecoration: 'none', fontWeight: 500 }}
              >
                {isEn ? 'Digital accessibility' : 'Accesibilidad digital'}
              </a>

              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => onBackToSearch?.()}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#6b7280',
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {isEn ? '← Return to Course Search' : '← Volver al Catálogo de Cursos'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <footer style={{
        background: '#ffffff',
        borderTop: '1px solid #e5e7eb',
        padding: '0.625rem 2rem',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '1.25rem',
        zIndex: 10
      }}>
        <a
          href="#accessibility-footer"
          onClick={(e) => {
            e.preventDefault();
            setActiveModal('accessibility');
          }}
          style={{ fontSize: '0.75rem', color: '#4b5563', textDecoration: 'underline' }}
        >
          {isEn ? 'Digital Accessibility' : 'Accesibilidad Digital'}
        </a>
        <a
          href="#privacy"
          onClick={(e) => {
            e.preventDefault();
            setActiveModal('privacy');
          }}
          style={{ fontSize: '0.75rem', color: '#4b5563', textDecoration: 'underline' }}
        >
          {isEn ? 'Privacy Policy' : 'Política de Privacidad'}
        </a>
      </footer>

      {/* ============================================================
          MODAL 1: FORGOT USERNAME (ACCOUNT LOOKUP)
         ============================================================ */}
      {activeModal === 'forgot' && (
        <div
          onClick={() => setActiveModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              maxWidth: '460px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 35px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Recover HarvardKey Username' : 'Recuperar Usuario HarvardKey'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.5, margin: '0 0 1rem 0' }}>
              {isEn
                ? 'Enter your school email address or full name associated with your Harvard record to recover your HUID / HarvardKey username.'
                : 'Ingresa tu correo institucional o nombre asociado a tu expediente para recuperar tu HUID / usuario de HarvardKey.'}
            </p>

            <form onSubmit={handleLookupUsername} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
                  {isEn ? 'School Email or Name' : 'Correo Institucional o Nombre'}
                </label>
                <input
                  type="text"
                  required
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  placeholder="carlos.ramirez@my.harvard.edu"
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '5px',
                    border: '1px solid #d1d5db',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              {recoverySearched && recoveredAccount && (
                <div style={{
                  background: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '0.875rem 1rem',
                  fontSize: '0.8125rem'
                }}>
                  <div style={{ fontWeight: 700, color: '#065f46', marginBottom: '6px' }}>
                    {isEn ? 'HarvardKey Account Found' : 'Cuenta HarvardKey Encontrada'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#6b7280' }}>{isEn ? 'Name:' : 'Nombre:'}</span>
                    <strong style={{ color: '#111827' }}>{recoveredAccount.nombres} {recoveredAccount.apellidos}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#6b7280' }}>{isEn ? 'Username / HUID:' : 'Usuario / HUID:'}</span>
                    <strong style={{ color: '#A51C30' }}>{recoveredAccount.matricula}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ color: '#6b7280' }}>{isEn ? 'Email:' : 'Correo:'}</span>
                    <span style={{ color: '#374151' }}>{recoveredAccount.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUsername(recoveredAccount.matricula);
                      setPassword(recoveredAccount.password || 'harvard2026');
                      setActiveModal(null);
                    }}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.75rem',
                      borderRadius: '5px',
                      border: 'none',
                      background: '#111827',
                      color: '#ffffff',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {isEn ? 'Use This Username to Sign In' : 'Usar Este Usuario para Iniciar Sesión'}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '5px',
                    border: '1px solid #d1d5db',
                    background: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Close' : 'Cerrar'}
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '0.5rem 1.15rem',
                    borderRadius: '5px',
                    border: 'none',
                    background: '#A51C30',
                    color: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Find Username' : 'Buscar Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 2: GETTING STARTED WITH HARVARDKEY
         ============================================================ */}
      {activeModal === 'getting-started' && (
        <div
          onClick={() => setActiveModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              maxWidth: '500px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 35px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Getting Started with HarvardKey' : 'Primeros Pasos con HarvardKey'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#374151', lineHeight: 1.55, margin: '0 0 1rem 0' }}>
              {isEn
                ? 'HarvardKey is Harvard University’s unified login credential providing access to my.Harvard, Course Search, Crimson Cart, and campus resources.'
                : 'HarvardKey es la credencial unificada de acceso de Harvard University para entrar a my.Harvard, búsqueda de cursos, Crimson Cart y servicios del campus.'}
            </p>

            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              marginBottom: '1.25rem',
              fontSize: '0.8125rem',
              color: '#374151',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div>
                <strong>1. {isEn ? 'New & Cross-Registration Students:' : 'Estudiantes de Nuevo Ingreso:'}</strong>{' '}
                {isEn
                  ? 'Complete the New User Registration form to generate your HUID and password.'
                  : 'Completa el formulario de Registro de Nuevo Usuario para generar tu HUID y contraseña.'}
              </div>
              <div>
                <strong>2. {isEn ? 'Sign In:' : 'Inicio de Sesión:'}</strong>{' '}
                {isEn
                  ? 'Use your HUID (e.g. 2023-0145) or institutional email to access the student dashboard.'
                  : 'Usa tu HUID (ej. 2023-0145) o correo institucional para acceder al portal estudiantil.'}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '5px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: '#374151',
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Close' : 'Cerrar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  if (onNavigateToRegistration) {
                    onNavigateToRegistration();
                  } else {
                    window.history.pushState({}, '', '/new-user-registration');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                style={{
                  padding: '0.5rem 1.2rem',
                  borderRadius: '5px',
                  border: 'none',
                  background: '#A51C30',
                  color: '#ffffff',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Register New User Account ›' : 'Registrar Nueva Cuenta ›'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 3: DIGITAL ACCESSIBILITY
         ============================================================ */}
      {activeModal === 'accessibility' && (
        <div
          onClick={() => setActiveModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              maxWidth: '540px',
              width: '100%',
              padding: '1.85rem 2rem',
              boxShadow: '0 20px 35px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'Harvard University Digital Accessibility Policy' : 'Política de Accesibilidad Digital de Harvard University'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#374151', lineHeight: 1.55, margin: '0 0 1rem 0' }}>
              {isEn
                ? 'Harvard University is committed to making its digital content and academic systems accessible to all students, faculty, staff, and visitors in conformance with WCAG 2.1 Level AA standards.'
                : 'Harvard University está comprometida con que su contenido digital y sus sistemas académicos sean accesibles para todos los estudiantes, docentes, personal y visitantes conforme al estándar WCAG 2.1 Nivel AA.'}
            </p>

            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              marginBottom: '1.15rem',
              fontSize: '0.8125rem',
              color: '#374151',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div>
                <strong>{isEn ? 'Keyboard Shortcuts:' : 'Atajos de Teclado:'}</strong>{' '}
                {isEn
                  ? 'Press Ctrl + / in Course Search to focus the main search bar; use Tab / Shift+Tab to navigate form controls.'
                  : 'Presiona Ctrl + / en el Catálogo de Cursos para enfocar el buscador; usa Tab / Shift+Tab para navegar entre controles.'}
              </div>
              <div>
                <strong>{isEn ? 'Bilingual Support:' : 'Soporte Bilingüe:'}</strong>{' '}
                {isEn
                  ? 'All portal views support instant English (EN) and Spanish (ES) language switching.'
                  : 'Todas las vistas del portal permiten cambiar instantáneamente entre Inglés (EN) y Español (ES).'}
              </div>
              <div>
                <strong>{isEn ? 'Assistive Technology Contact:' : 'Contacto de Asistencia:'}</strong>{' '}
                <span style={{ color: '#A51C30' }}>digitalaccessibility@harvard.edu</span>
              </div>
            </div>

            {/* Interactive Accessibility Preference Toggle */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              marginBottom: '1.25rem'
            }}>
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#111827' }}>
                  {isEn ? 'High-Contrast Form Borders' : 'Bordes de Alto Contraste en Formularios'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {isEn ? 'Enhances input field visibility on login screens' : 'Mejora la visibilidad de los campos de texto'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={highContrastInputs}
                onChange={(e) => setHighContrastInputs(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: '#A51C30', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '5px',
                  border: 'none',
                  background: '#A51C30',
                  color: '#ffffff',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Done' : 'Aceptar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL 4: PRIVACY POLICY
         ============================================================ */}
      {activeModal === 'privacy' && (
        <div
          onClick={() => setActiveModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              maxWidth: '500px',
              width: '100%',
              padding: '1.75rem 2rem',
              boxShadow: '0 20px 35px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isEn ? 'HarvardKey Privacy & FERPA Statement' : 'Política de Privacidad y Protección FERPA'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.35rem', color: '#6b7280', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#374151', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
              {isEn
                ? 'Harvard University protects student educational records in accordance with the Family Educational Rights and Privacy Act (FERPA). Authentication tokens and session data are used solely to authorize access to official academic services.'
                : 'Harvard University protege los expedientes académicos estudiantiles de conformidad con la normativa FERPA. Los datos de autenticación y sesión se utilizan exclusivamente para autorizar el acceso a los servicios académicos oficiales.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '5px',
                  border: 'none',
                  background: '#A51C30',
                  color: '#ffffff',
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
    </div>
  );
};
