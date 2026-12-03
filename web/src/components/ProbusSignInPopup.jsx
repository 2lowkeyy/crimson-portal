import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HarvardShield, IconExternalLink } from './CrimsonIcons';

export const ProbusSignInPopup = ({ onInlineClose, onInlineSuccess, externalPopupRef }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const [step, setStep] = useState('waiting'); // 'waiting' | 'verified'
  const [popupIsOpen, setPopupIsOpen] = useState(true);
  const [syncedName, setSyncedName] = useState('');

  const localPopupRef = useRef(null);
  const baselineSyncVersionRef = useRef(null);
  const hasCompletedRef = useRef(false);

  const getActivePopup = () => {
    if (externalPopupRef && externalPopupRef.current) {
      return externalPopupRef.current;
    }
    return localPopupRef.current;
  };

  const closeActivePopup = () => {
    const popup = getActivePopup();
    if (popup && !popup.closed) {
      try {
        popup.close();
      } catch {
        // ignore
      }
    }
    setPopupIsOpen(false);
  };

  const handleOpenOrFocusProbus = () => {
    const existing = getActivePopup();
    if (existing && !existing.closed) {
      existing.focus();
      setPopupIsOpen(true);
      return;
    }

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
      const opened = window.open(
        'https://academy.icda.edu.do/login?fromPortal=true',
        'ProbusRealLoginWindow',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no,toolbar=no,menubar=no`
      );
      if (externalPopupRef) {
        externalPopupRef.current = opened;
      } else {
        localPopupRef.current = opened;
      }
      if (opened) {
        setPopupIsOpen(true);
        opened.focus();
      }
    } catch {
      // ignore
    }
  };

  const completeSignIn = (syncedData) => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    closeActivePopup();

    const p = syncedData?.perfil || {};
    const label = [p.nombres, p.apellidos].filter(Boolean).join(' ') || p.matricula || '';
    setSyncedName(label);
    setStep('verified');

    try {
      sessionStorage.setItem('harvard_probus_session', JSON.stringify(syncedData));
    } catch {
      // ignore
    }

    setTimeout(() => {
      closeActivePopup();
      if (onInlineSuccess) {
        onInlineSuccess(syncedData);
      } else {
        window.location.href = '/dashboard?synced=true';
      }
    }, 450);
  };

  useEffect(() => {
    const popup = getActivePopup();
    if (popup && !popup.closed) {
      setPopupIsOpen(true);
    }

    let isMounted = true;
    const pollEndpoints = [
      'http://localhost:8080/api/probus/sync/latest',
      'http://localhost:8082/api/probus/sync/latest'
    ];

    const pollLatestSync = async () => {
      for (const url of pollEndpoints) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            if (!isMounted) return;
            const currentVer = typeof data.syncVersion === 'number' ? data.syncVersion : 0;
            if (baselineSyncVersionRef.current === null) {
              baselineSyncVersionRef.current = currentVer;
            } else if (currentVer > baselineSyncVersionRef.current && data.synced && !hasCompletedRef.current) {
              completeSignIn(data);
            }
            break;
          }
        } catch {
          // ignore if backend offline
        }
      }
    };

    const handleMessage = (event) => {
      if (event.data && event.data.type === 'PROBUS_SYNC_SUCCESS' && event.data.data && !hasCompletedRef.current) {
        completeSignIn(event.data.data);
      }
    };

    window.addEventListener('message', handleMessage);
    pollLatestSync();

    const backendPollInterval = setInterval(pollLatestSync, 1000);
    const popupWatchInterval = setInterval(() => {
      if (!isMounted) return;
      const currentPopup = getActivePopup();
      setPopupIsOpen(Boolean(currentPopup && !currentPopup.closed));
    }, 500);

    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
      clearInterval(backendPollInterval);
      clearInterval(popupWatchInterval);
    };
  }, []);

  const handleCancel = () => {
    try {
      window.postMessage({ type: 'PROBUS_LOGIN_CANCELLED' }, '*');
    } catch {
      // ignore
    }
    closeActivePopup();
    if (onInlineClose) onInlineClose();
    else window.location.href = '/login';
  };

  return (
    <div style={{
      minHeight: onInlineClose ? 'auto' : '100vh',
      background: onInlineClose ? 'transparent' : '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: onInlineClose ? '0' : '1.25rem',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: '#ffffff',
        borderRadius: '10px',
        border: '1px solid #dadce0',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.18)',
        overflow: 'hidden'
      }}>
        {/* Top Bar */}
        <div style={{
          padding: '0.7rem 1.25rem',
          borderBottom: '1px solid #e5e7eb',
          background: '#f9fafb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.76rem',
          color: '#374151',
          fontWeight: 600
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: step === 'verified' || popupIsOpen ? '#10b981' : '#A51C30',
              display: 'inline-block'
            }} />
            <span>Probus · academy.icda.edu.do</span>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            style={{
              background: 'none',
              border: 'none',
              color: '#6b7280',
              fontSize: '1.15rem',
              cursor: 'pointer',
              lineHeight: 1
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '2rem 1.85rem 1.85rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '0.85rem' }}>
            <HarvardShield size={30} />
            <span style={{ fontSize: '1.08rem', fontWeight: 700, color: '#111827' }}>
              my.harvard
            </span>
          </div>

          {step === 'verified' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#ecfdf5',
                border: '2px solid #10b981',
                color: '#065f46',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                fontWeight: 700
              }}>
                ✓
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
                {isEn ? `Welcome, ${syncedName}` : `Bienvenido, ${syncedName}`}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                {isEn ? 'Opening your portal...' : 'Abriendo tu portal...'}
              </div>
            </div>
          ) : (
            <div>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#111827', margin: '0 0 0.45rem 0' }}>
                {isEn ? 'Waiting for Probus sign-in' : 'Esperando inicio de sesión en Probus'}
              </h1>
              <p style={{ fontSize: '0.82rem', color: '#4b5563', margin: '0 0 1.45rem 0', lineHeight: 1.5 }}>
                {popupIsOpen
                  ? (isEn
                      ? 'Complete your sign-in in the Probus window. It will close automatically once verified.'
                      : 'Inicia sesión con tu cuenta en la ventana de Probus. Se cerrará automáticamente al terminar.')
                  : (isEn
                      ? 'The Probus sign-in window was closed. Reopen it to continue.'
                      : 'La ventana de inicio de sesión de Probus se cerró. Ábrela de nuevo para continuar.')}
              </p>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    padding: '0.58rem 1.1rem',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    background: '#ffffff',
                    color: '#374151',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>

                <button
                  type="button"
                  onClick={handleOpenOrFocusProbus}
                  style={{
                    padding: '0.58rem 1.2rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#A51C30',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>
                    {popupIsOpen
                      ? (isEn ? 'Focus Probus Window' : 'Ver ventana de Probus')
                      : (isEn ? 'Open Probus' : 'Abrir Probus')}
                  </span>
                  <IconExternalLink size={12} color="#ffffff" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
