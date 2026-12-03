import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export const SignUpPage = ({ onCancel, onRegistered, onGoToLogin }) => {
  const { lang, setLanguage } = useLanguage();
  const isEn = lang === 'en';

  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    dob: '',
    gender: '',
    school: '',
    schoolEmail: '',
    schoolId: '',
    harvardSchool: '',
    password: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [createdAccount, setCreatedAccount] = useState(null);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const generatedId = formData.schoolId.trim() || `2026-0${Math.floor(100 + Math.random() * 899)}`;
    const isSantiago = formData.school.toLowerCase().includes('santiago');
    const careerMap = {
      FAS: 'Ciencias de la Computación',
      SEAS: 'Ingeniería de Software',
      HBS: 'Business Administration',
      HLS: 'Juris Doctor (Law)',
      HKS: 'Public Policy',
      HMS: 'Medical Sciences'
    };

    const newUser = {
      role: 'student',
      matricula: generatedId,
      nombres: formData.firstName.trim(),
      apellidos: formData.lastName.trim(),
      middleName: formData.middleName.trim(),
      initials: `${(formData.firstName.trim()[0] || 'H')}${(formData.lastName.trim()[0] || 'U')}`.toUpperCase(),
      carrera: careerMap[formData.harvardSchool] || 'Ingeniería de Software',
      email: formData.schoolEmail.trim(),
      recintoId: isSantiago ? 2 : 1,
      recintoNombre: isSantiago ? 'Recinto Santiago' : 'Sede Central (Santo Domingo)',
      periodo: '2026-C3',
      school: formData.school,
      harvardSchool: formData.harvardSchool,
      dob: formData.dob,
      gender: formData.gender,
      password: formData.password || 'harvard2026',
      createdAt: new Date().toISOString()
    };

    // Persist in localStorage so SignInPage and Admin Directory can read it
    try {
      const existingRaw = localStorage.getItem('harvard_registered_users');
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];
      const filtered = existingList.filter(
        u =>
          u.matricula?.toLowerCase() !== newUser.matricula.toLowerCase() &&
          u.email?.toLowerCase() !== newUser.email.toLowerCase()
      );
      localStorage.setItem('harvard_registered_users', JSON.stringify([newUser, ...filtered]));
    } catch {
      // ignore storage errors
    }

    // Sync new account to crimson-academics (/api/academic/students)
    try {
      await fetch('http://localhost:8080/api/academic/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentNumber: newUser.matricula,
          firstNames: newUser.nombres,
          lastNames: newUser.apellidos,
          email: newUser.email,
          phone: '809-555-0199',
          program: newUser.carrera,
          campusId: newUser.recintoId
        })
      });
    } catch {
      // fallback to local persistence when offline
    }

    setTimeout(() => {
      setSubmitting(false);
      setCreatedAccount(newUser);
    }, 250);
  };

  const handleBack = () => {
    if (onCancel) {
      onCancel();
    } else if (window.history.length > 1) {
      window.history.back();
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      {/* Top Language & Quick Bar */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        width: '100%',
        padding: '1.25rem 2rem 0',
        display: 'flex',
        justifyContent: 'flex-end'
      }}>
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

      {/* Main Two-Column Official Layout */}
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        width: '100%',
        padding: '2rem 2rem 5rem',
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 420px) minmax(400px, 1fr)',
        gap: '4rem'
      }}>
        {/* Left Column: Brand & Instructions */}
        <div>
          <div style={{ marginBottom: '2.75rem' }}>
            <img
              src="/harvard_assets/portal/myh_logo_dark.4eb6077770c6.svg"
              alt="my.HARVARD"
              style={{ height: '28px', width: 'auto', display: 'block', cursor: 'pointer' }}
              onClick={handleBack}
            />
          </div>

          <h1 style={{
            fontSize: '1.375rem',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '0.5rem',
            lineHeight: 1.3
          }}>
            {isEn ? 'Cross-Registration & New User Application' : 'Solicitud de Registro de Nuevo Usuario'}
          </h1>

          <h2 style={{
            fontSize: '0.9375rem',
            fontWeight: 600,
            color: '#1f2937',
            marginBottom: '1.25rem'
          }}>
            {isEn
              ? 'For Tufts Friedman and Fletcher, Brown, MGH, and Participating Campus Students'
              : 'Para Estudiantes de Tufts, Brown, MGH y Recintos Universitarios Participantes'}
          </h2>

          <p style={{
            fontSize: '0.84rem',
            lineHeight: '1.6',
            color: '#374151',
            marginBottom: '1.25rem'
          }}>
            {isEn ? (
              <>
                Please use this form to provide your personal details and confirm your affiliation with a participating school or campus. Once completed, your <span style={{ color: '#A51C30', textDecoration: 'underline' }}>HarvardKey</span> account and Harvard ID (HUID) will be activated immediately so you can log into my.Harvard and enroll in courses.
              </>
            ) : (
              <>
                Utiliza este formulario para proporcionar tus datos personales y confirmar tu afiliación académica. Una vez completado, tu cuenta <span style={{ color: '#A51C30', textDecoration: 'underline' }}>HarvardKey</span> y tu ID (HUID) quedarán activados de inmediato para iniciar sesión en my.Harvard e inscribir asignaturas.
              </>
            )}
          </p>

          <p style={{
            fontSize: '0.84rem',
            lineHeight: '1.6',
            color: '#4b5563',
            fontStyle: 'italic',
            marginBottom: '2rem'
          }}>
            {isEn
              ? 'Note: if you already have a Harvard ID and Key, completing this registration form will associate your coursework with your existing records.'
              : 'Nota: si ya posees un Harvard ID y HarvardKey, completar este formulario asociará tus asignaturas con tu expediente académico activo.'}
          </p>

          <button
            type="button"
            onClick={handleBack}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: '#A51C30',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {isEn ? '← Back to my.Harvard Course Search' : '← Volver al Catálogo de Cursos my.Harvard'}
          </button>
        </div>

        {/* Right Column: Registration Form */}
        <div>
          <h2 style={{
            fontSize: '1.125rem',
            fontWeight: 600,
            color: '#111827',
            marginBottom: '2rem'
          }}>
            {isEn ? 'Spring 2027 Registration' : 'Registro Académico Primavera 2027'}
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* First Name */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'First Name' : 'Nombres'}
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={e => handleChange('firstName', e.target.value)}
                placeholder={isEn ? 'e.g. Sofía' : 'Ej. Sofía'}
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              />
            </div>

            {/* Middle Name */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'flex-start', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151', paddingTop: '6px' }}>
                {isEn ? 'Middle Name' : 'Segundo Nombre'}
              </label>
              <div>
                <input
                  type="text"
                  value={formData.middleName}
                  onChange={e => handleChange('middleName', e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
                />
                <span style={{ display: 'block', fontSize: '0.725rem', color: '#6b7280', marginTop: '4px' }}>
                  {isEn ? 'Optional field' : 'Campo opcional'}
                </span>
              </div>
            </div>

            {/* Last Name */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'Last Name' : 'Apellidos'}
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={e => handleChange('lastName', e.target.value)}
                placeholder={isEn ? 'e.g. Herrera Castillo' : 'Ej. Herrera Castillo'}
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              />
            </div>

            {/* Date of Birth */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'Date of Birth' : 'Fecha de Nacimiento'}
              </label>
              <input
                type="text"
                required
                placeholder="MM/DD/YYYY"
                value={formData.dob}
                onChange={e => handleChange('dob', e.target.value)}
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              />
            </div>

            {/* Gender */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'Gender' : 'Género'}
              </label>
              <select
                required
                value={formData.gender}
                onChange={e => handleChange('gender', e.target.value)}
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              >
                <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                <option value="Female">{isEn ? 'Female' : 'Femenino'}</option>
                <option value="Male">{isEn ? 'Male' : 'Masculino'}</option>
                <option value="Non-Binary">{isEn ? 'Non-Binary' : 'No binario'}</option>
                <option value="Prefer not to say">{isEn ? 'Prefer not to say' : 'Prefiero no indicar'}</option>
              </select>
            </div>

            {/* School */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'Home School / Campus' : 'Institución / Recinto'}
              </label>
              <select
                required
                value={formData.school}
                onChange={e => handleChange('school', e.target.value)}
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              >
                <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                <option value="Sede Central (Santo Domingo)">{isEn ? 'Main Campus (Santo Domingo)' : 'Sede Central (Santo Domingo)'}</option>
                <option value="Recinto Santiago">{isEn ? 'Santiago Campus' : 'Recinto Santiago'}</option>
                <option value="Brown University">Brown University</option>
                <option value="Tufts Fletcher">Tufts Fletcher School</option>
                <option value="Tufts Friedman">Tufts Friedman School</option>
                <option value="MGH Institute">MGH Institute of Health Professions</option>
              </select>
            </div>

            {/* School Email */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'School Email' : 'Correo Institucional'}
              </label>
              <input
                type="email"
                required
                value={formData.schoolEmail}
                onChange={e => handleChange('schoolEmail', e.target.value)}
                placeholder="student@my.harvard.edu"
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              />
            </div>

            {/* School ID */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>
                {isEn ? 'School ID / HUID' : 'Matrícula / HUID'}
              </label>
              <input
                type="text"
                required
                value={formData.schoolId}
                onChange={e => handleChange('schoolId', e.target.value)}
                placeholder="2026-0410"
                style={{ padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
              />
            </div>

            {/* Harvard School */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'flex-start', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151', paddingTop: '6px' }}>
                {isEn ? 'Harvard School' : 'Facultad Harvard'}
              </label>
              <div>
                <select
                  required
                  value={formData.harvardSchool}
                  onChange={e => handleChange('harvardSchool', e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
                >
                  <option value="">{isEn ? 'Select...' : 'Seleccionar...'}</option>
                  <option value="SEAS">John A. Paulson School of Engineering (SEAS)</option>
                  <option value="FAS">Faculty of Arts & Sciences (FAS)</option>
                  <option value="HBS">Harvard Business School (HBS)</option>
                  <option value="HLS">Harvard Law School (HLS)</option>
                  <option value="HKS">Harvard Kennedy School (HKS)</option>
                  <option value="HMS">Harvard Medical School (HMS)</option>
                </select>
                <span style={{ display: 'block', fontSize: '0.725rem', color: '#6b7280', marginTop: '6px', lineHeight: 1.4 }}>
                  {isEn
                    ? 'This will be used in our ID Management system for initial setup and will not limit which Harvard Schools you can petition.'
                    : 'Se utilizará en nuestro sistema de gestión de identidad para la configuración inicial sin limitar las facultades en las que puedes inscribir cursos.'}
                </span>
              </div>
            </div>

            {/* HarvardKey Password */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'flex-start', gap: '1rem' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151', paddingTop: '6px' }}>
                {isEn ? 'HarvardKey Password' : 'Contraseña HarvardKey'}
              </label>
              <div>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                  placeholder="••••••••••••"
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '0.875rem' }}
                />
                <span style={{ display: 'block', fontSize: '0.725rem', color: '#6b7280', marginTop: '4px' }}>
                  {isEn
                    ? 'Create a password to sign in with your School ID or Email via HarvardKey.'
                    : 'Crea una contraseña para iniciar sesión con tu Matrícula o Correo en HarvardKey.'}
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '0.75rem',
              marginTop: '1.5rem',
              paddingTop: '1rem'
            }}>
              <button
                type="button"
                onClick={handleBack}
                className="btn-white"
                style={{
                  padding: '0.55rem 1.25rem',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="btn-crimson"
                style={{
                  padding: '0.55rem 1.5rem',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  background: '#A51C30',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {submitting
                  ? (isEn ? 'Registering...' : 'Registrando...')
                  : (isEn ? 'Register' : 'Registrar Cuenta')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Registration Complete Modal */}
      {createdAccount && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(17, 24, 39, 0.55)',
          backdropFilter: 'blur(3px)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '10px',
            maxWidth: '500px',
            width: '100%',
            padding: '2rem',
            boxShadow: '0 20px 35px rgba(0, 0, 0, 0.2)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <img
                src="/harvard_assets/portal/myh_logo_dark.4eb6077770c6.svg"
                alt="my.HARVARD"
                style={{ height: '24px', width: 'auto' }}
              />
              <span style={{
                padding: '3px 10px',
                borderRadius: '9999px',
                background: '#ecfdf5',
                color: '#065f46',
                fontSize: '0.75rem',
                fontWeight: 700
              }}>
                {isEn ? 'HarvardKey Claimed' : 'HarvardKey Activado'}
              </span>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', margin: '0 0 0.5rem 0' }}>
              {isEn ? 'Registration Completed Successfully' : 'Registro Completado Exitosamente'}
            </h3>

            <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
              {isEn
                ? `Welcome, ${createdAccount.nombres} ${createdAccount.apellidos}. Your HarvardKey credentials have been provisioned and linked to my.Harvard.`
                : `Bienvenido/a, ${createdAccount.nombres} ${createdAccount.apellidos}. Tus credenciales HarvardKey han sido creadas y vinculadas a my.Harvard.`}
            </p>

            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              marginBottom: '1.5rem',
              fontSize: '0.84rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Student Name:' : 'Estudiante:'}</span>
                <strong style={{ color: '#111827' }}>{createdAccount.nombres} {createdAccount.apellidos}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'HUID / Username:' : 'HUID / Usuario:'}</span>
                <strong style={{ color: '#A51C30' }}>{createdAccount.matricula}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'School Email:' : 'Correo:'}</span>
                <strong style={{ color: '#111827' }}>{createdAccount.email}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>{isEn ? 'Campus:' : 'Recinto:'}</span>
                <strong style={{ color: '#111827' }}>{createdAccount.recintoNombre}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  if (onGoToLogin) {
                    onGoToLogin(createdAccount.matricula);
                  } else if (onRegistered) {
                    onRegistered(createdAccount);
                  }
                }}
                style={{
                  padding: '0.55rem 1.15rem',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Sign In Page' : 'Ir a Iniciar Sesión'}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onRegistered) {
                    onRegistered(createdAccount);
                  }
                }}
                style={{
                  padding: '0.55rem 1.35rem',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#A51C30',
                  color: '#ffffff',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {isEn ? 'Enter Student Portal ›' : 'Entrar al Portal Estudiantil ›'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
