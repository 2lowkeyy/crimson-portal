-- ==========================================================
-- CRIMSON PORTAL — ACADEMIC MANAGEMENT PLATFORM
-- SCRIPT 01: RELATIONAL SCHEMA, INDEXES, AND SEED DATA
-- ENGINE: PostgreSQL 14+
-- ==========================================================

DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS classrooms CASCADE;
DROP TABLE IF EXISTS buildings CASCADE;
DROP TABLE IF EXISTS campuses CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS faq_entries CASCADE;

-- 1. University Campuses (Geolocation anchors)
CREATE TABLE campuses (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    phone VARCHAR(30),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Campus Buildings
CREATE TABLE buildings (
    id SERIAL PRIMARY KEY,
    campus_id INT REFERENCES campuses(id) ON DELETE CASCADE,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    floor_count INT DEFAULT 1,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Geolocated Classrooms
CREATE TABLE classrooms (
    id SERIAL PRIMARY KEY,
    building_id INT REFERENCES buildings(id) ON DELETE CASCADE,
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    floor INT NOT NULL DEFAULT 1,
    capacity INT NOT NULL DEFAULT 30,
    room_type VARCHAR(50) DEFAULT 'Lecture', -- 'Lecture', 'Lab', 'Auditorium'
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Students
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    student_number VARCHAR(20) UNIQUE NOT NULL,
    first_names VARCHAR(100) NOT NULL,
    last_names VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(30),
    program VARCHAR(100) NOT NULL,
    campus_id INT REFERENCES campuses(id),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Courses
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    credits INT NOT NULL DEFAULT 3,
    prerequisite VARCHAR(50) DEFAULT 'None',
    active BOOLEAN DEFAULT TRUE
);

-- 6. Course Enrollments
CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(id) ON DELETE CASCADE,
    classroom_id INT REFERENCES classrooms(id),
    term VARCHAR(20) NOT NULL,
    weekday VARCHAR(20) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, course_id, term)
);

-- 7. Course Grades
CREATE TABLE grades (
    id SERIAL PRIMARY KEY,
    enrollment_id INT REFERENCES enrollments(id) ON DELETE CASCADE UNIQUE,
    midterm_1 NUMERIC(5, 2) DEFAULT 0.00,
    midterm_2 NUMERIC(5, 2) DEFAULT 0.00,
    final_exam NUMERIC(5, 2) DEFAULT 0.00,
    final_score NUMERIC(5, 2) GENERATED ALWAYS AS (midterm_1 + midterm_2 + final_exam) STORED,
    status VARCHAR(20) DEFAULT 'In Progress', -- 'Passed', 'Failed', 'In Progress'
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Institutional Announcements (Consumed by AI Assistant)
CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'General',
    published_on DATE DEFAULT CURRENT_DATE,
    valid_until DATE,
    campus_id INT REFERENCES campuses(id)
);

-- 9. Institutional FAQ Knowledge Base (Consumed by AI Assistant)
CREATE TABLE faq_entries (
    id SERIAL PRIMARY KEY,
    topic VARCHAR(100) NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    active BOOLEAN DEFAULT TRUE
);

-- ==========================================================
-- OPTIMIZED INDEXING STRATEGY (8 Indexes)
-- ==========================================================

-- 1. Partial index for active campuses
CREATE INDEX IF NOT EXISTS idx_campuses_active ON campuses(id) WHERE active = TRUE;

-- 2. Composite index for active classrooms by building
CREATE INDEX IF NOT EXISTS idx_classrooms_building_active ON classrooms(building_id, active);

-- 3. Geolocation proximity index on classroom coordinates
CREATE INDEX IF NOT EXISTS idx_classrooms_coordinates ON classrooms(latitude, longitude);

-- 4. Partial composite index for active students by campus and program
CREATE INDEX IF NOT EXISTS idx_students_campus_program ON students(campus_id, program) WHERE active = TRUE;

-- 5. Composite index for student enrollment history by term
CREATE INDEX IF NOT EXISTS idx_enrollments_student_term ON enrollments(student_id, term);

-- 6. Foreign-key index for grade joins
CREATE INDEX IF NOT EXISTS idx_grades_enrollment ON grades(enrollment_id);

-- 7. Composite index for announcement validity lookups by campus
CREATE INDEX IF NOT EXISTS idx_announcements_validity ON announcements(valid_until, campus_id);

-- 8. Partial index for active FAQ lookups by topic
CREATE INDEX IF NOT EXISTS idx_faq_active_topic ON faq_entries(topic) WHERE active = TRUE;

-- ==========================================================
-- INITIAL SEED DATA
-- ==========================================================

INSERT INTO campuses (code, name, address, latitude, longitude, phone) VALUES
('REC-SD', 'Santo Domingo Main Campus', 'Av. Máximo Gómez esq. México, Santo Domingo, R.D.', 18.4718600, -69.9329400, '809-555-0100'),
('REC-STI', 'Santiago Regional Campus', 'Av. 27 de Febrero esq. Imbert, Santiago de los Caballeros, R.D.', 19.4517000, -70.6970300, '809-555-0200');

INSERT INTO buildings (campus_id, code, name, floor_count, latitude, longitude) VALUES
(1, 'BLDG-A', 'Administration & Lecture Hall A (Santo Domingo)', 4, 18.4719000, -69.9328000),
(1, 'BLDG-B', 'Engineering & Computing Labs B (Santo Domingo)', 3, 18.4717500, -69.9331000),
(2, 'BLDG-STI-1', 'Central Academic Hall (Santiago)', 3, 19.4518000, -70.6969000);

INSERT INTO classrooms (building_id, code, name, floor, capacity, room_type, latitude, longitude) VALUES
(1, 'A-101', 'Main Lecture Hall A-101', 1, 45, 'Lecture', 18.4719100, -69.9327900),
(1, 'A-202', 'Seminar Room A-202', 2, 35, 'Lecture', 18.4719200, -69.9328100),
(2, 'LAB-B105', 'Computing Laboratory B-105', 1, 30, 'Lab', 18.4717400, -69.9331200),
(3, 'STI-101', 'Santiago Multipurpose Room 101', 1, 40, 'Lecture', 19.4518100, -70.6968900);

INSERT INTO courses (code, name, credits, prerequisite) VALUES
('INF-510', 'Software Engineering II', 4, 'INF-500'),
('INF-520', 'Microservices Architecture', 4, 'INF-410'),
('MAT-210', 'Vector Calculus', 4, 'MAT-110'),
('HUM-101', 'Professional Ethics', 2, 'None');

INSERT INTO students (student_number, first_names, last_names, email, phone, program, campus_id) VALUES
('2023-0145', 'Carlos', 'Ramírez Peña', 'carlos.ramirez@crimson.edu.do', '809-555-1234', 'Software Engineering', 1),
('2023-0890', 'Laura', 'Gómez Méndez', 'laura.gomez@crimson.edu.do', '829-555-5678', 'Systems Engineering', 2);

INSERT INTO enrollments (student_id, course_id, classroom_id, term, weekday, start_time, end_time) VALUES
(1, 1, 1, '2026-C3', 'Monday', '18:00:00', '20:00:00'),
(1, 2, 3, '2026-C3', 'Wednesday', '18:00:00', '22:00:00'),
(2, 2, 4, '2026-C3', 'Thursday', '19:00:00', '22:00:00');

INSERT INTO grades (enrollment_id, midterm_1, midterm_2, final_exam, status) VALUES
(1, 28.50, 27.00, 35.00, 'Passed'),
(2, 25.00, 26.50, 0.00, 'In Progress');

INSERT INTO announcements (title, content, category, valid_until, campus_id) VALUES
('Course Withdrawal Deadline', 'The official deadline for ordinary course withdrawals for term 2026-C3 closes on Friday, November 27 at 11:59 PM through the student portal.', 'Academic', '2026-11-27', NULL),
('2027-C1 Pre-Registration Opens', 'Course pre-selection for the first term of 2027 begins on December 10 ordered by cumulative GPA.', 'Registrar', '2026-12-15', NULL),
('Scheduled Power Maintenance — Santiago Campus', 'Electrical maintenance is scheduled this Saturday from 8:00 AM to 2:00 PM in the Central Academic Hall in Santiago.', 'Urgent', '2026-11-28', 2);

INSERT INTO faq_entries (topic, question, answer) VALUES
('Processes', 'How do I request an official academic transcript?', 'Open Student Services > Document Requests in the portal, cover the RD$500 fee, and allow 48 business hours for digital issuance or Registrar pickup.'),
('Processes', 'How do I withdraw from an enrolled course?', 'Withdrawals are processed under Enrollment > Withdrawals during the first 8 weeks of the term with no overdue balance.'),
('Grades', 'What is the institutional grading scale?', 'A (90-100 Excellent), B (80-89 Good), C (70-79 Satisfactory), F (below 70 Failing). Minimum regular cumulative GPA is 2.0.'),
('Registrar', 'What are the graduation requirements?', 'Complete 100% of required program credits, 60 community service hours, capstone project defense, and financial clearance.');
