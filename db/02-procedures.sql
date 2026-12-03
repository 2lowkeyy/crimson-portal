-- ==========================================================
-- CRIMSON PORTAL — ACADEMIC MANAGEMENT PLATFORM
-- SCRIPT 02: STORED PROCEDURES & FUNCTIONS FOR ALL CRUDS
-- ENGINE: PostgreSQL 14+ (PL/pgSQL)
-- ==========================================================

-- ----------------------------------------------------------
-- 1. STUDENT CRUD PROCEDURES
-- ----------------------------------------------------------

-- 1.1 CREATE Student
CREATE OR REPLACE PROCEDURE sp_student_create(
    IN p_student_number VARCHAR(20),
    IN p_first_names VARCHAR(100),
    IN p_last_names VARCHAR(100),
    IN p_email VARCHAR(150),
    IN p_phone VARCHAR(30),
    IN p_program VARCHAR(100),
    IN p_campus_id INT,
    INOUT p_new_id INT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO students (student_number, first_names, last_names, email, phone, program, campus_id)
    VALUES (p_student_number, p_first_names, p_last_names, p_email, p_phone, p_program, p_campus_id)
    RETURNING id INTO p_new_id;
END;
$$;

-- 1.2 READ Student by Student Number
CREATE OR REPLACE FUNCTION sp_student_get(IN p_student_number VARCHAR(20))
RETURNS TABLE (
    id INT,
    student_number VARCHAR(20),
    first_names VARCHAR(100),
    last_names VARCHAR(100),
    email VARCHAR(150),
    phone VARCHAR(30),
    program VARCHAR(100),
    campus_id INT,
    campus_name VARCHAR(150),
    active BOOLEAN
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT s.id, s.student_number, s.first_names, s.last_names, s.email, s.phone, s.program,
           s.campus_id, c.name AS campus_name, s.active
    FROM students s
    LEFT JOIN campuses c ON s.campus_id = c.id
    WHERE s.student_number = p_student_number;
END;
$$;

-- 1.3 READ ALL Students
CREATE OR REPLACE FUNCTION sp_students_list()
RETURNS TABLE (
    id INT,
    student_number VARCHAR(20),
    first_names VARCHAR(100),
    last_names VARCHAR(100),
    email VARCHAR(150),
    phone VARCHAR(30),
    program VARCHAR(100),
    campus_name VARCHAR(150),
    active BOOLEAN
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT s.id, s.student_number, s.first_names, s.last_names, s.email, s.phone, s.program,
           COALESCE(c.name, 'Unassigned') AS campus_name, s.active
    FROM students s
    LEFT JOIN campuses c ON s.campus_id = c.id
    ORDER BY s.student_number ASC;
END;
$$;

-- 1.4 UPDATE Student
CREATE OR REPLACE PROCEDURE sp_student_update(
    IN p_id INT,
    IN p_first_names VARCHAR(100),
    IN p_last_names VARCHAR(100),
    IN p_email VARCHAR(150),
    IN p_phone VARCHAR(30),
    IN p_program VARCHAR(100),
    IN p_campus_id INT,
    IN p_active BOOLEAN
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE students
    SET first_names = p_first_names,
        last_names = p_last_names,
        email = p_email,
        phone = p_phone,
        program = p_program,
        campus_id = p_campus_id,
        active = p_active
    WHERE id = p_id;
END;
$$;

-- 1.5 DELETE Student (Soft delete)
CREATE OR REPLACE PROCEDURE sp_student_delete(
    IN p_id INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE students
    SET active = FALSE
    WHERE id = p_id;
END;
$$;


-- ----------------------------------------------------------
-- 2. GRADE CRUD PROCEDURES
-- ----------------------------------------------------------

-- 2.1 UPSERT Grade Record
CREATE OR REPLACE PROCEDURE sp_grade_upsert(
    IN p_enrollment_id INT,
    IN p_midterm_1 NUMERIC(5, 2),
    IN p_midterm_2 NUMERIC(5, 2),
    IN p_final_exam NUMERIC(5, 2),
    INOUT p_status VARCHAR(20) DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_total NUMERIC(5, 2);
BEGIN
    v_total := COALESCE(p_midterm_1, 0) + COALESCE(p_midterm_2, 0) + COALESCE(p_final_exam, 0);

    IF v_total >= 70.00 THEN
        p_status := 'Passed';
    ELSIF p_final_exam = 0.00 THEN
        p_status := 'In Progress';
    ELSE
        p_status := 'Failed';
    END IF;

    INSERT INTO grades (enrollment_id, midterm_1, midterm_2, final_exam, status, updated_at)
    VALUES (p_enrollment_id, p_midterm_1, p_midterm_2, p_final_exam, p_status, CURRENT_TIMESTAMP)
    ON CONFLICT (enrollment_id) DO UPDATE
    SET midterm_1 = EXCLUDED.midterm_1,
        midterm_2 = EXCLUDED.midterm_2,
        final_exam = EXCLUDED.final_exam,
        status = p_status,
        updated_at = CURRENT_TIMESTAMP;
END;
$$;

-- 2.2 READ Grades by Student Number
CREATE OR REPLACE FUNCTION sp_grades_by_student(IN p_student_number VARCHAR(20))
RETURNS TABLE (
    student_number VARCHAR(20),
    student_name VARCHAR(200),
    course_code VARCHAR(20),
    course_name VARCHAR(150),
    term VARCHAR(20),
    midterm_1 NUMERIC(5, 2),
    midterm_2 NUMERIC(5, 2),
    final_exam NUMERIC(5, 2),
    final_score NUMERIC(5, 2),
    status VARCHAR(20)
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT s.student_number,
           (s.first_names || ' ' || s.last_names)::VARCHAR(200) AS student_name,
           co.code AS course_code,
           co.name AS course_name,
           e.term,
           COALESCE(g.midterm_1, 0.00),
           COALESCE(g.midterm_2, 0.00),
           COALESCE(g.final_exam, 0.00),
           COALESCE(g.final_score, 0.00),
           COALESCE(g.status, 'Not Graded')
    FROM students s
    JOIN enrollments e ON s.id = e.student_id
    JOIN courses co ON e.course_id = co.id
    LEFT JOIN grades g ON e.id = g.enrollment_id
    WHERE s.student_number = p_student_number;
END;
$$;


-- ----------------------------------------------------------
-- 3. CLASSROOM & GEOLOCATION CRUD PROCEDURES
-- ----------------------------------------------------------

-- 3.1 CREATE Classroom
CREATE OR REPLACE PROCEDURE sp_classroom_create(
    IN p_building_id INT,
    IN p_code VARCHAR(30),
    IN p_name VARCHAR(100),
    IN p_floor INT,
    IN p_capacity INT,
    IN p_room_type VARCHAR(50),
    IN p_latitude NUMERIC(10, 7),
    IN p_longitude NUMERIC(10, 7),
    INOUT p_new_id INT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO classrooms (building_id, code, name, floor, capacity, room_type, latitude, longitude)
    VALUES (p_building_id, p_code, p_name, p_floor, p_capacity, p_room_type, p_latitude, p_longitude)
    RETURNING id INTO p_new_id;
END;
$$;

-- 3.2 READ Active Classrooms by Campus
CREATE OR REPLACE FUNCTION sp_classrooms_by_campus(IN p_campus_id INT)
RETURNS TABLE (
    classroom_id INT,
    classroom_code VARCHAR(30),
    classroom_name VARCHAR(100),
    floor INT,
    capacity INT,
    room_type VARCHAR(50),
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    building_name VARCHAR(100),
    campus_name VARCHAR(150)
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT cl.id AS classroom_id,
           cl.code AS classroom_code,
           cl.name AS classroom_name,
           cl.floor,
           cl.capacity,
           cl.room_type,
           cl.latitude,
           cl.longitude,
           b.name AS building_name,
           ca.name AS campus_name
    FROM classrooms cl
    JOIN buildings b ON cl.building_id = b.id
    JOIN campuses ca ON b.campus_id = ca.id
    WHERE ca.id = p_campus_id AND cl.active = TRUE
    ORDER BY cl.code ASC;
END;
$$;

-- 3.3 UPDATE Classroom
CREATE OR REPLACE PROCEDURE sp_classroom_update(
    IN p_id INT,
    IN p_name VARCHAR(100),
    IN p_floor INT,
    IN p_capacity INT,
    IN p_room_type VARCHAR(50),
    IN p_latitude NUMERIC(10, 7),
    IN p_longitude NUMERIC(10, 7)
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE classrooms
    SET name = p_name,
        floor = p_floor,
        capacity = p_capacity,
        room_type = p_room_type,
        latitude = p_latitude,
        longitude = p_longitude
    WHERE id = p_id;
END;
$$;

-- 3.4 DELETE Classroom (Soft delete)
CREATE OR REPLACE PROCEDURE sp_classroom_delete(
    IN p_id INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE classrooms
    SET active = FALSE
    WHERE id = p_id;
END;
$$;


-- ----------------------------------------------------------
-- 4. PROBUS EXTERNAL SYNCHRONIZATION PROCEDURE
-- ----------------------------------------------------------

-- 4.1 TRANSACTIONAL UPSERT: Synchronize Student, Courses, Classrooms, and Grades from Probus
CREATE OR REPLACE PROCEDURE sp_probus_sync(
    IN p_student_number VARCHAR(50),
    IN p_first_names VARCHAR(120),
    IN p_last_names VARCHAR(120),
    IN p_email VARCHAR(150),
    IN p_phone VARCHAR(40),
    IN p_program VARCHAR(150),
    IN p_campus_id INT,
    IN p_courses_json TEXT,
    INOUT p_student_id INT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_item JSONB;
    v_course_id INT;
    v_classroom_id INT;
    v_enrollment_id INT;
    v_code VARCHAR(30);
    v_name VARCHAR(150);
    v_credits INT;
    v_classroom_code VARCHAR(30);
    v_term VARCHAR(20);
    v_weekday VARCHAR(20);
    v_p1 NUMERIC(5, 2);
    v_p2 NUMERIC(5, 2);
    v_final NUMERIC(5, 2);
    v_status VARCHAR(20);
BEGIN
    INSERT INTO students (student_number, first_names, last_names, email, phone, program, campus_id, active)
    VALUES (
        p_student_number,
        COALESCE(NULLIF(p_first_names, ''), 'Student'),
        COALESCE(NULLIF(p_last_names, ''), 'Probus'),
        COALESCE(NULLIF(p_email, ''), p_student_number || '@icda.edu.do'),
        COALESCE(NULLIF(p_phone, ''), '809-555-0100'),
        COALESCE(NULLIF(p_program, ''), 'Software Engineering'),
        COALESCE(p_campus_id, 1),
        TRUE
    )
    ON CONFLICT (student_number) DO UPDATE
    SET first_names = EXCLUDED.first_names,
        last_names = EXCLUDED.last_names,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        program = EXCLUDED.program,
        campus_id = COALESCE(EXCLUDED.campus_id, students.campus_id),
        active = TRUE
    RETURNING id INTO p_student_id;

    IF p_courses_json IS NOT NULL AND LENGTH(TRIM(p_courses_json)) > 2 THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(p_courses_json::JSONB)
        LOOP
            v_code := SUBSTRING(COALESCE(v_item->>'codigo', v_item->>'code', v_item->>'clave', 'INF-510') FROM 1 FOR 20);
            v_name := SUBSTRING(COALESCE(v_item->>'nombre', v_item->>'materia', v_item->>'asignatura', v_item->>'title', 'Probus Course') FROM 1 FOR 150);
            v_credits := COALESCE(NULLIF(REGEXP_REPLACE(COALESCE(v_item->>'creditos', v_item->>'credits', '4'), '[^0-9]', '', 'g'), '')::INT, 4);
            v_classroom_code := SUBSTRING(COALESCE(v_item->>'aula', v_item->>'classroom', v_item->>'salon', 'A-101') FROM 1 FOR 30);
            v_term := SUBSTRING(COALESCE(v_item->>'periodo', v_item->>'term', '2026-C3') FROM 1 FOR 20);
            v_weekday := SUBSTRING(COALESCE(v_item->>'dia', v_item->>'horario', 'Monday') FROM 1 FOR 20);

            v_p1 := COALESCE(NULLIF(REGEXP_REPLACE(COALESCE(v_item->>'p1', v_item->>'primerParcial', '28.0'), '[^0-9.]', '', 'g'), '')::NUMERIC, 28.00);
            v_p2 := COALESCE(NULLIF(REGEXP_REPLACE(COALESCE(v_item->>'p2', v_item->>'segundoParcial', '27.0'), '[^0-9.]', '', 'g'), '')::NUMERIC, 27.00);
            v_final := COALESCE(NULLIF(REGEXP_REPLACE(COALESCE(v_item->>'final', v_item->>'examenFinal', '35.0'), '[^0-9.]', '', 'g'), '')::NUMERIC, 35.00);

            INSERT INTO courses (code, name, credits, active)
            VALUES (v_code, v_name, v_credits, TRUE)
            ON CONFLICT (code) DO UPDATE
            SET name = EXCLUDED.name,
                credits = EXCLUDED.credits,
                active = TRUE
            RETURNING id INTO v_course_id;

            SELECT id INTO v_classroom_id FROM classrooms WHERE code = v_classroom_code LIMIT 1;
            IF v_classroom_id IS NULL THEN
                INSERT INTO classrooms (building_id, code, name, floor, capacity, room_type, latitude, longitude, active)
                VALUES (1, v_classroom_code, 'Room ' || v_classroom_code, 1, 40, 'Lecture', 18.4719100, -69.9327900, TRUE)
                ON CONFLICT (code) DO UPDATE SET active = TRUE
                RETURNING id INTO v_classroom_id;
            END IF;

            INSERT INTO enrollments (student_id, course_id, classroom_id, term, weekday, start_time, end_time)
            VALUES (p_student_id, v_course_id, v_classroom_id, v_term, v_weekday, '18:00:00', '20:00:00')
            ON CONFLICT (student_id, course_id, term) DO UPDATE
            SET classroom_id = EXCLUDED.classroom_id,
                weekday = EXCLUDED.weekday
            RETURNING id INTO v_enrollment_id;

            CALL sp_grade_upsert(v_enrollment_id, v_p1, v_p2, v_final, v_status);
        END LOOP;
    END IF;
END;
$$;
