import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const DATA_DICTIONARY = {
  // Careers / Programs
  'Ingeniería de Software': { en: 'Software Engineering', es: 'Ingeniería de Software' },
  'Ingeniería de Software (SEAS)': { en: 'Software Engineering (SEAS)', es: 'Ingeniería de Software (SEAS)' },
  'Software Engineering': { en: 'Software Engineering', es: 'Ingeniería de Software' },
  'Software Engineering (SEAS)': { en: 'Software Engineering (SEAS)', es: 'Ingeniería de Software (SEAS)' },
  'Ingeniería de Sistemas': { en: 'Systems Engineering', es: 'Ingeniería de Sistemas' },
  'Systems Engineering': { en: 'Systems Engineering', es: 'Ingeniería de Sistemas' },
  'Ciencias de la Computación': { en: 'Computer Science', es: 'Ciencias de la Computación' },
  'Computer Science': { en: 'Computer Science', es: 'Ciencias de la Computación' },

  // Campuses
  'Recinto Santo Domingo': { en: 'Santo Domingo Campus', es: 'Recinto Santo Domingo' },
  'Sede Central (Santo Domingo)': { en: 'Main Campus (Santo Domingo)', es: 'Sede Central (Santo Domingo)' },
  'Main Campus (Santo Domingo)': { en: 'Main Campus (Santo Domingo)', es: 'Sede Central (Santo Domingo)' },
  'Santo Domingo': { en: 'Santo Domingo', es: 'Santo Domingo' },
  'Recinto Santiago': { en: 'Santiago Campus', es: 'Recinto Santiago' },
  'Santiago Campus': { en: 'Santiago Campus', es: 'Recinto Santiago' },
  'Santiago': { en: 'Santiago', es: 'Santiago' },

  // Grade Statuses
  'Aprobado': { en: 'Passed', es: 'Aprobado' },
  'Passed': { en: 'Passed', es: 'Aprobado' },
  'Cursando': { en: 'In Progress', es: 'Cursando' },
  'En Curso': { en: 'In Progress', es: 'En Curso' },
  'In Progress': { en: 'In Progress', es: 'Cursando' },
  'Sin Calificar': { en: 'Ungraded', es: 'Sin Calificar' },

  // Subjects
  'Ingeniería de Software II': { en: 'Software Engineering II', es: 'Ingeniería de Software II' },
  'Software Engineering II': { en: 'Software Engineering II', es: 'Ingeniería de Software II' },
  'Arquitectura de Microservicios': { en: 'Microservices Architecture', es: 'Arquitectura de Microservicios' },
  'Microservices Architecture': { en: 'Microservices Architecture', es: 'Arquitectura de Microservicios' },
  'Estructuras de Datos y Algoritmos': { en: 'Data Structures and Algorithms', es: 'Estructuras de Datos y Algoritmos' },
  'Data Structures and Algorithms': { en: 'Data Structures and Algorithms', es: 'Estructuras de Datos y Algoritmos' },
  'Cálculo Vectorial y Multivariable': { en: 'Multivariable & Vector Calculus', es: 'Cálculo Vectorial y Multivariable' },
  'Multivariable & Vector Calculus': { en: 'Multivariable & Vector Calculus', es: 'Cálculo Vectorial y Multivariable' },

  // Classrooms & Buildings
  'Aula Magna Teórica': { en: 'Main Lecture Hall', es: 'Aula Magna Teórica' },
  'Main Lecture Hall': { en: 'Main Lecture Hall', es: 'Aula Magna Teórica' },
  'Laboratorio de Cómputos': { en: 'Computer Science Lab', es: 'Laboratorio de Cómputos' },
  'Laboratorio de Cómputos II': { en: 'Computer Science Lab II', es: 'Laboratorio de Cómputos II' },
  'Computer Science Lab II': { en: 'Computer Science Lab II', es: 'Laboratorio de Cómputos II' },
  'Aula de Conferencias': { en: 'Conference Room', es: 'Aula de Conferencias' },
  'Conference Room': { en: 'Conference Room', es: 'Aula de Conferencias' },
  'Aula Multiuso': { en: 'Multipurpose Lecture Room', es: 'Aula Multiuso' },
  'Aula Multiuso e Innovación': { en: 'Innovation & Multipurpose Hall', es: 'Aula Multiuso e Innovación' },
  'Innovation & Multipurpose Hall': { en: 'Innovation & Multipurpose Hall', es: 'Aula Multiuso e Innovación' },
  'Laboratorio de Redes y Sistemas': { en: 'Networks & Systems Lab', es: 'Laboratorio de Redes y Sistemas' },
  'Networks & Systems Lab': { en: 'Networks & Systems Lab', es: 'Laboratorio de Redes y Sistemas' },

  'Edificio A': { en: 'Building A', es: 'Edificio A' },
  'Edificio A (Aulas Principales)': { en: 'Building A (Main Classrooms)', es: 'Edificio A (Aulas Principales)' },
  'Building A (Main Classrooms)': { en: 'Building A (Main Classrooms)', es: 'Edificio A (Aulas Principales)' },
  'Edificio B': { en: 'Building B', es: 'Edificio B' },
  'Edificio B (Laboratorios & Cómputo)': { en: 'Building B (Computing Labs)', es: 'Edificio B (Laboratorios y Cómputo)' },
  'Building B (Computing Labs)': { en: 'Building B (Computing Labs)', es: 'Edificio B (Laboratorios y Cómputo)' },
  'Edificio Central': { en: 'Central Academic Building', es: 'Edificio Central' },
  'Edificio Académico Central': { en: 'Central Academic Building', es: 'Edificio Académico Central' },
  'Central Academic Building': { en: 'Central Academic Building', es: 'Edificio Académico Central' },
  'Edificio de Ingeniería': { en: 'Engineering Building', es: 'Edificio de Ingeniería' },
  'Engineering Building': { en: 'Engineering Building', es: 'Edificio de Ingeniería' },

  'Disponible': { en: 'Available', es: 'Disponible' },
  'Available': { en: 'Available', es: 'Disponible' },
  'En clase': { en: 'In Session', es: 'En clase' },
  'In Session': { en: 'In Session', es: 'En clase' },
  'Teórica': { en: 'Lecture', es: 'Teórica' },
  'Laboratorio': { en: 'Laboratory', es: 'Laboratorio' }
};

export const translateDataValue = (value, lang = 'en') => {
  if (!value || typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (DATA_DICTIONARY[trimmed]) {
    return DATA_DICTIONARY[trimmed][lang] || trimmed;
  }
  return value;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('harvard_portal_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('harvard_portal_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = (targetLang) => {
    if (targetLang === 'en' || targetLang === 'es') {
      setLang(targetLang);
    } else {
      setLang(prev => (prev === 'en' ? 'es' : 'en'));
    }
  };

  const td = (val) => translateDataValue(val, lang);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, td }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      lang: 'en',
      setLang: () => {},
      toggleLang: () => {},
      td: (v) => translateDataValue(v, 'en')
    };
  }
  return context;
};
