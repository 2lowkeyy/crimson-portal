import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  HarvardFooterLogo,
  IconBrowseKnowledge,
  IconEmailAt,
  IconSubmitTicket
} from './CrimsonIcons';

export const SiteFooter = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const policyLinks = isEn
    ? [
        { label: 'Accessibility', href: '#accessibility' },
        { label: 'Digital Accessibility', href: '#digital-accessibility' },
        { label: 'Report Copyright Infringement', href: '#copyright' },
        { label: 'Privacy Notice', href: '#privacy' },
        { label: 'Policies and Guidelines', href: '#policies' }
      ]
    : [
        { label: 'Accesibilidad', href: '#accessibility' },
        { label: 'Accesibilidad Digital', href: '#digital-accessibility' },
        { label: 'Reportar Infracción de Derechos de Autor', href: '#copyright' },
        { label: 'Aviso de Privacidad', href: '#privacy' },
        { label: 'Políticas y Directrices', href: '#policies' }
      ];

  return (
    <footer style={{
      background: '#161616',
      color: '#ffffff',
      borderTop: '1px solid #262626',
      marginTop: 'auto',
      padding: '4rem 3rem 3.5rem'
    }}>
      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1.2fr) minmax(220px, 1fr) minmax(320px, 1.4fr)',
        gap: '4rem',
        alignItems: 'start'
      }}>
        {/* Left Column: Brand & Copyright */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
          <div>
            <HarvardFooterLogo />
          </div>

          <div style={{
            fontSize: '0.8125rem',
            color: '#9ca3af',
            lineHeight: 1.5,
            marginTop: '2.5rem'
          }}>
            {isEn
              ? 'Copyright © 2026 The President and Fellows of Harvard College'
              : 'Copyright © 2026 Presidente y Miembros de Harvard College'}
          </div>
        </div>

        {/* Center Column: Legal & Policy Links */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.875rem',
          fontSize: '0.875rem'
        }}>
          {policyLinks.map(link => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => { e.preventDefault(); }}
              style={{
                color: '#d1d5db',
                textDecoration: 'none',
                transition: 'color 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#d1d5db'}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right Column: Support & Help Desk with Icons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Browse Knowledge */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ color: '#ffffff', marginTop: '2px', flexShrink: 0 }}>
              <IconBrowseKnowledge size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.2, marginBottom: '3px' }}>
                {isEn ? 'Browse Knowledge' : 'Base de Conocimiento'}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#9ca3af', lineHeight: 1.4 }}>
                {isEn
                  ? 'Find troubleshooting and learning information.'
                  : 'Encuentra guías de aprendizaje y solución de problemas.'}
              </div>
            </div>
          </div>

          {/* Email */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ color: '#ffffff', marginTop: '2px', flexShrink: 0 }}>
              <IconEmailAt size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.2, marginBottom: '3px' }}>
                {isEn ? 'Email' : 'Correo Electrónico'}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#9ca3af', lineHeight: 1.4 }}>
                ithelp@harvard.edu
              </div>
            </div>
          </div>

          {/* Submit a Ticket */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ color: '#ffffff', marginTop: '2px', flexShrink: 0 }}>
              <IconSubmitTicket size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.2, marginBottom: '3px' }}>
                {isEn ? 'Submit a Ticket' : 'Enviar una Solicitud'}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#9ca3af', lineHeight: 1.4 }}>
                {isEn
                  ? 'Request help from the HUIT Service Desk'
                  : 'Solicita asistencia de la Mesa de Servicio HUIT'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
