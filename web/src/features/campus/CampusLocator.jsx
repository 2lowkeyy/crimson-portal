import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { IconExternalLink } from '../../components/CrimsonIcons';

export const CampusLocator = ({
  apiBase = 'http://localhost:8080/api',
  userRecintoId = 1,
  enrolledCourses = [],
  initialClassroomCode = null
}) => {
  const { lang, td } = useLanguage();
  const isEn = lang === 'en';

  const [selectedCampus, setSelectedCampus] = useState(userRecintoId || 1);
  const [viewFilter, setViewFilter] = useState('all'); // 'all' | 'enrolled'
  const [classrooms, setClassrooms] = useState([]);
  const [proximity, setProximity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [gpsCoords, setGpsCoords] = useState({ lat: 18.47186, lng: -69.93294 });

  const allDaysList = ['SU', 'M', 'T', 'W', 'TH', 'F', 'S'];

  useEffect(() => {
    if (userRecintoId && userRecintoId !== selectedCampus) {
      setSelectedCampus(userRecintoId);
    }
  }, [userRecintoId]);

  useEffect(() => {
    loadClassrooms(selectedCampus);
    const lat = selectedCampus === 1 ? 18.47186 : 19.45170;
    const lng = selectedCampus === 1 ? -69.93294 : -70.69703;
    setGpsCoords({ lat, lng });
    fetchProximity(lat, lng, selectedCampus === 1 ? 'sd' : 'sti');
  }, [selectedCampus]);

  useEffect(() => {
    if (initialClassroomCode && classrooms.length > 0) {
      const cleanCode = initialClassroomCode.split('·')[0].trim().toLowerCase();
      const found = classrooms.find(
        room =>
          room.code?.toLowerCase() === cleanCode ||
          initialClassroomCode.toLowerCase().includes(room.code?.toLowerCase())
      );
      if (found) {
        setSelectedClassroom(found);
      }
    }
  }, [initialClassroomCode, classrooms]);

  const normalizeClassroom = (r) => ({
    id: r.id,
    code: r.code || r.codigo,
    name: r.name || r.nombre,
    floor: r.floor ?? r.piso ?? 1,
    capacity: r.capacity ?? r.capacidad ?? 35,
    roomType: r.roomType || r.tipo || 'Lecture',
    buildingName: r.buildingName || r.edificioNombre || 'Main Academic Hall',
    distanceMeters: r.distanceMeters ?? r.distanciaMetros ?? 120,
    latitude: Number(r.latitude ?? r.latitud ?? r.lat ?? 18.47191),
    longitude: Number(r.longitude ?? r.longitud ?? r.lon ?? -69.93279)
  });

  const loadClassrooms = async (campusId) => {
    try {
      const res = await fetch(`${apiBase}/campus/campuses/${campusId}/classrooms`);
      if (res.ok) {
        const data = (await res.json()).map(normalizeClassroom);
        setClassrooms(data);
        if (data.length > 0) setSelectedClassroom(data[0]);
      } else {
        throw new Error('Fallback');
      }
    } catch {
      const fallbackRooms = campusId === 1 ? [
        {
          id: 1,
          code: 'A-101',
          name: 'Aula Magna Teórica',
          floor: 1,
          capacity: 45,
          roomType: 'Lecture',
          buildingName: 'Edificio A (Aulas Principales)',
          distanceMeters: 120,
          latitude: 18.4721,
          longitude: -69.9327
        },
        {
          id: 2,
          code: 'B-105',
          name: 'Laboratorio de Cómputos II',
          floor: 1,
          capacity: 30,
          roomType: 'Laboratory',
          buildingName: 'Edificio B (Laboratorios & Cómputo)',
          distanceMeters: 155,
          latitude: 18.4715,
          longitude: -69.9333
        },
        {
          id: 3,
          code: 'A-202',
          name: 'Aula de Conferencias',
          floor: 2,
          capacity: 35,
          roomType: 'Seminar',
          buildingName: 'Edificio A (Aulas Principales)',
          distanceMeters: 180,
          latitude: 18.4723,
          longitude: -69.9325
        },
        {
          id: 4,
          code: 'Northwest B103',
          name: 'Science & AI Lecture Room',
          floor: 1,
          capacity: 75,
          roomType: 'Lecture',
          buildingName: 'Edificio Ciencias & Ingeniería',
          distanceMeters: 210,
          latitude: 18.4726,
          longitude: -69.9322
        }
      ] : [
        {
          id: 5,
          code: 'STI-101',
          name: 'Aula Multiuso e Innovación',
          floor: 1,
          capacity: 40,
          roomType: 'Lecture',
          buildingName: 'Edificio Académico Central',
          distanceMeters: 85,
          latitude: 19.4519,
          longitude: -70.6968
        },
        {
          id: 6,
          code: 'STI-204',
          name: 'Laboratorio de Redes y Sistemas',
          floor: 2,
          capacity: 28,
          roomType: 'Laboratory',
          buildingName: 'Edificio de Ingeniería',
          distanceMeters: 140,
          latitude: 19.4514,
          longitude: -70.6973
        }
      ];
      setClassrooms(fallbackRooms);
      if (fallbackRooms.length > 0) setSelectedClassroom(fallbackRooms[0]);
    }
  };

  const fetchProximity = async (lat, lng, presetKey) => {
    setLoading(true);
    setGpsCoords({ lat, lng });
    try {
      const res = await fetch(`${apiBase}/campus/proximity?lat=${lat}&lng=${lng}`);
      if (res.ok) {
        const data = await res.json();
        setProximity({
          distanceMeters: data.distanceMeters,
          insideCampus: data.insideCampus
        });
        if (Array.isArray(data.nearbyClassrooms) && data.nearbyClassrooms.length > 0) {
          const normalized = data.nearbyClassrooms.map(normalizeClassroom);
          setClassrooms(normalized);
          setSelectedClassroom(normalized[0]);
        }
      } else {
        throw new Error('Fallback proximity');
      }
    } catch {
      const isSd = presetKey === 'sd';
      setProximity({
        distanceMeters: isSd ? 120 : 85,
        insideCampus: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLiveGps = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchProximity(pos.coords.latitude, pos.coords.longitude, 'live');
        },
        () => {
          setLoading(false);
        }
      );
    }
  };

  const getAssignedCourseForClassroom = (room) => {
    if (!Array.isArray(enrolledCourses) || enrolledCourses.length === 0) return null;
    const codeLower = (room.code || '').toLowerCase();
    return enrolledCourses.find(c => {
      const fac = (c.facility || c.location || '').toLowerCase();
      return codeLower && fac.includes(codeLower);
    });
  };

  const mergedClassrooms = (() => {
    const base = [...classrooms];
    if (Array.isArray(enrolledCourses)) {
      enrolledCourses.forEach((course, idx) => {
        const facRaw = (course.facility || course.location || '').trim();
        if (!facRaw) return;
        const codePart = facRaw.split('·')[0].trim();
        const exists = base.some(r => facRaw.toLowerCase().includes((r.code || '').toLowerCase()));
        if (!exists && codePart) {
          const isVirtual = codePart.toUpperCase().includes('VIRT');
          const floorMatch = codePart.match(/A-(\d)/i);
          const resolvedFloor = floorMatch ? Number(floorMatch[1]) : 1;
          base.unshift({
            id: `probus-room-${idx}`,
            code: codePart,
            name: isVirtual
              ? `${isEn ? 'Virtual Classroom' : 'Aula Virtual UNICDA'} (${codePart})`
              : `${isEn ? 'Classroom' : 'Aula'} ${codePart} — ${course.code}`,
            floor: resolvedFloor,
            capacity: 40,
            roomType: isVirtual ? 'Virtual / Hybrid' : 'Lecture',
            buildingName: facRaw.includes('·') ? facRaw.split('·')[1].trim() : 'Edificio A (Distrito Nacional)',
            distanceMeters: isVirtual ? 0 : (110 + idx * 12),
            latitude: selectedCampus === 1 ? 18.4720 : 19.4518,
            longitude: selectedCampus === 1 ? -69.9328 : -70.6969
          });
        }
      });
    }
    return base;
  })();

  const displayedClassrooms = mergedClassrooms.filter(room => {
    if (viewFilter === 'enrolled') {
      return Boolean(getAssignedCourseForClassroom(room));
    }
    return true;
  });

  const activeMapLat = selectedClassroom?.latitude || gpsCoords.lat;
  const activeMapLng = selectedClassroom?.longitude || gpsCoords.lng;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${activeMapLat},${activeMapLng}&hl=${lang}&z=17&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${activeMapLat},${activeMapLng}`;

  return (
    <div style={{ animation: 'menuFadeIn 0.2s ease' }}>
      <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span>{isEn ? 'Student Home' : 'Inicio Estudiante'}</span>
        <span>›</span>
        <span style={{ color: '#111827', fontWeight: 500 }}>
          {isEn ? 'Classrooms & Campus' : 'Aulas y Campus'}
        </span>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.25rem'
      }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#111827', margin: 0 }}>
          {isEn ? 'Classrooms & Campus' : 'Aulas y Campus'}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            onClick={() => setViewFilter(viewFilter === 'enrolled' ? 'all' : 'enrolled')}
            style={{
              background: viewFilter === 'enrolled' ? '#f3f4f6' : '#ffffff',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '0.5rem 0.95rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#374151',
              cursor: 'pointer'
            }}
          >
            {viewFilter === 'enrolled'
              ? (isEn ? 'Showing My Enrolled Classrooms' : 'Mostrando Mis Aulas Inscritas')
              : (isEn ? 'Filter by My Enrolled Courses' : 'Filtrar por Mis Cursos Inscritos')}
          </button>

          <button
            type="button"
            onClick={handleLiveGps}
            disabled={loading}
            style={{
              background: '#ffffff',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '0.5rem 0.95rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#374151',
              cursor: 'pointer'
            }}
          >
            {loading
              ? (isEn ? 'Updating Location...' : 'Actualizando Ubicación...')
              : (isEn ? 'Update GPS Proximity' : 'Actualizar Proximidad GPS')}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {[
            { id: 1, label: isEn ? 'Main Campus (Santo Domingo)' : 'Sede Central (Santo Domingo)' },
            { id: 2, label: isEn ? 'Santiago Campus' : 'Recinto Santiago' }
          ].map(tab => {
            const active = selectedCampus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCampus(tab.id)}
                style={{
                  background: active ? '#ffffff' : 'transparent',
                  border: active ? '1px solid #e5e7eb' : 'none',
                  borderBottom: active ? '3px solid #A41034' : 'none',
                  borderRadius: '6px',
                  padding: '0.5rem 1.15rem',
                  fontSize: '0.84rem',
                  fontWeight: active ? 700 : 500,
                  color: active ? '#A41034' : '#374151',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {proximity && (
          <div style={{ fontSize: '0.8125rem', color: '#4b5563' }}>
            {isEn ? 'Campus Proximity:' : 'Proximidad al Recinto:'}{' '}
            <strong style={{ color: '#111827' }}>{proximity.distanceMeters} m</strong> ·{' '}
            <span>
              {proximity.insideCampus
                ? (isEn ? 'Within Campus Perimeter' : 'Dentro del Perímetro Académico')
                : (isEn ? 'Off-Campus' : 'Fuera del Perímetro')}
            </span>
          </div>
        )}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.15fr 1fr',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          padding: '1.5rem 1.75rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111827', margin: 0 }}>
              {isEn
                ? `Campus Facilities & Classrooms (${displayedClassrooms.length})`
                : `Aulas e Instalaciones del Recinto (${displayedClassrooms.length})`}
            </h2>
            <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>
              {selectedCampus === 1 ? 'Santo Domingo' : 'Santiago'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {displayedClassrooms.map(room => {
              const isSelected = selectedClassroom?.id === room.id;
              const assignedCourse = getAssignedCourseForClassroom(room);
              const courseDays = assignedCourse?.days || ['M', 'W'];
              const walkMin = Math.max(1, Math.round((room.distanceMeters || 120) / 75));

              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedClassroom(room)}
                  style={{
                    borderRadius: '10px',
                    border: isSelected ? '1.5px solid #111827' : '1px solid #e5e7eb',
                    padding: '1.25rem 1.4rem',
                    background: '#ffffff',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                    boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.05)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.96rem', fontWeight: 700, color: '#111827' }}>
                        {td(room.name)}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: '#f3f4f6',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#374151'
                      }}>
                        {room.code}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: '#fdf2f4',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#A41034'
                      }}>
                        {td(room.roomType || 'Lecture')}
                      </span>
                    </div>

                    {assignedCourse && (
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: '#f3f4f6',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#111827'
                      }}>
                        {isEn ? `Enrolled: ${assignedCourse.code}` : `Inscrita: ${assignedCourse.code}`}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.8125rem', color: '#4b5563', marginBottom: '0.85rem' }}>
                    {td(room.buildingName)} · {isEn ? `Floor ${room.floor}` : `Piso ${room.floor}`} ·{' '}
                    {isEn ? `Capacity: ${room.capacity}` : `Capacidad: ${room.capacity}`}
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 1.25fr 1fr',
                    gap: '0.85rem',
                    fontSize: '0.8rem',
                    color: '#4b5563',
                    alignItems: 'center',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid #f3f4f6'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#111827' }}>
                        {assignedCourse
                          ? `${assignedCourse.code} · ${td(assignedCourse.title)}`
                          : (isEn ? 'Open Academic Facility' : 'Aula Académica General')}
                      </div>
                      <div style={{ marginTop: '3px', color: '#6b7280' }}>
                        {assignedCourse ? assignedCourse.instructor : (isEn ? 'Full Term' : 'Periodo Completo')}
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                        {allDaysList.map(d => {
                          const sel = courseDays.includes(d);
                          return (
                            <span
                              key={d}
                              style={{
                                width: '21px',
                                height: '21px',
                                borderRadius: '50%',
                                border: sel ? '1.5px solid #111827' : '1px solid #e5e7eb',
                                color: sel ? '#111827' : '#9ca3af',
                                fontWeight: sel ? 700 : 400,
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
                      <div>{assignedCourse ? assignedCourse.time : '8:00am - 6:00pm'}</div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div>
                        {isEn ? 'Distance:' : 'Distancia:'}{' '}
                        <strong style={{ color: '#111827' }}>{room.distanceMeters} m</strong>
                      </div>
                      <div style={{ marginTop: '3px', color: '#A41034', fontWeight: 600 }}>
                        ~{walkMin} min {isEn ? 'walk ›' : 'a pie ›'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                  {selectedClassroom ? td(selectedClassroom.name) : (isEn ? 'Campus Map' : 'Mapa del Recinto')}
                </h3>
                {selectedClassroom && (
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: '#f3f4f6',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#374151'
                  }}>
                    {selectedClassroom.code}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '2px' }}>
                {selectedClassroom
                  ? `${td(selectedClassroom.buildingName)} · ${isEn ? `Floor ${selectedClassroom.floor}` : `Piso ${selectedClassroom.floor}`}`
                  : (selectedCampus === 1 ? 'Sede Central (Santo Domingo)' : 'Recinto Santiago')}
              </div>
            </div>

            <a
              href={externalMapUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#374151',
                fontSize: '0.78rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              <span>{isEn ? 'Open in Google Maps' : 'Abrir en Google Maps'}</span>
              <IconExternalLink size={12} color="#374151" />
            </a>
          </div>

          <div style={{ width: '100%', height: '420px', background: '#f3f4f6' }}>
            <iframe
              title="Campus Classroom Map"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              src={mapEmbedUrl}
            />
          </div>

          <div style={{
            padding: '0.9rem 1.5rem',
            borderTop: '1px solid #e5e7eb',
            background: '#f9fafb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.78rem',
            color: '#4b5563'
          }}>
            <span>
              {selectedCampus === 1
                ? (isEn ? 'Main Campus — Santo Domingo' : 'Sede Central — Santo Domingo')
                : (isEn ? 'Santiago Regional Campus' : 'Recinto Regional — Santiago')}
            </span>
            <span>
              {selectedClassroom
                ? (isEn
                    ? `${selectedClassroom.distanceMeters} m from your location`
                    : `${selectedClassroom.distanceMeters} m desde tu ubicación`)
                : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
