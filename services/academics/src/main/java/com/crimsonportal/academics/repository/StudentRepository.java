package com.crimsonportal.academics.repository;

import com.crimsonportal.academics.model.GradeDto;
import com.crimsonportal.academics.model.Student;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.Types;
import java.util.List;
import java.util.Optional;

@Repository
public class StudentRepository {

    private final JdbcTemplate jdbcTemplate;

    public StudentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Integer createStudent(Student student) {
        return jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_student_create(?, ?, ?, ?, ?, ?, ?, ?)")) {
                cs.setString(1, student.getStudentNumber());
                cs.setString(2, student.getFirstNames());
                cs.setString(3, student.getLastNames());
                cs.setString(4, student.getEmail());
                cs.setString(5, student.getPhone());
                cs.setString(6, student.getProgram());
                cs.setInt(7, student.getCampusId() != null ? student.getCampusId() : 1);
                cs.registerOutParameter(8, Types.INTEGER);
                cs.execute();
                return cs.getInt(8);
            }
        });
    }

    public Optional<Student> findByStudentNumber(String studentNumber) {
        String sql = "SELECT * FROM sp_student_get(?)";
        List<Student> list = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Student s = new Student();
            s.setId(rs.getInt("id"));
            s.setStudentNumber(rs.getString("student_number"));
            s.setFirstNames(rs.getString("first_names"));
            s.setLastNames(rs.getString("last_names"));
            s.setEmail(rs.getString("email"));
            s.setPhone(rs.getString("phone"));
            s.setProgram(rs.getString("program"));
            s.setCampusId(rs.getInt("campus_id"));
            s.setCampusName(rs.getString("campus_name"));
            s.setActive(rs.getBoolean("active"));
            return s;
        }, studentNumber);
        return list.stream().findFirst();
    }

    public List<Student> listStudents() {
        String sql = "SELECT * FROM sp_students_list()";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Student s = new Student();
            s.setId(rs.getInt("id"));
            s.setStudentNumber(rs.getString("student_number"));
            s.setFirstNames(rs.getString("first_names"));
            s.setLastNames(rs.getString("last_names"));
            s.setEmail(rs.getString("email"));
            s.setPhone(rs.getString("phone"));
            s.setProgram(rs.getString("program"));
            s.setCampusName(rs.getString("campus_name"));
            s.setActive(rs.getBoolean("active"));
            return s;
        });
    }

    public void updateStudent(Student student) {
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_student_update(?, ?, ?, ?, ?, ?, ?, ?)")) {
                cs.setInt(1, student.getId());
                cs.setString(2, student.getFirstNames());
                cs.setString(3, student.getLastNames());
                cs.setString(4, student.getEmail());
                cs.setString(5, student.getPhone());
                cs.setString(6, student.getProgram());
                cs.setInt(7, student.getCampusId() != null ? student.getCampusId() : 1);
                cs.setBoolean(8, student.getActive() == null || student.getActive());
                cs.execute();
                return null;
            }
        });
    }

    public void deleteStudent(Integer id) {
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_student_delete(?)")) {
                cs.setInt(1, id);
                cs.execute();
                return null;
            }
        });
    }

    public String upsertGrade(GradeDto grade) {
        return jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_grade_upsert(?, ?, ?, ?, ?)")) {
                cs.setInt(1, grade.getEnrollmentId());
                cs.setBigDecimal(2, grade.getMidterm1());
                cs.setBigDecimal(3, grade.getMidterm2());
                cs.setBigDecimal(4, grade.getFinalExam());
                cs.registerOutParameter(5, Types.VARCHAR);
                cs.execute();
                return cs.getString(5);
            }
        });
    }

    public List<GradeDto> listGradesByStudent(String studentNumber) {
        String sql = "SELECT * FROM sp_grades_by_student(?)";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            GradeDto g = new GradeDto();
            g.setStudentNumber(rs.getString("student_number"));
            g.setStudentName(rs.getString("student_name"));
            g.setCourseCode(rs.getString("course_code"));
            g.setCourseName(rs.getString("course_name"));
            g.setTerm(rs.getString("term"));
            g.setMidterm1(rs.getBigDecimal("midterm_1"));
            g.setMidterm2(rs.getBigDecimal("midterm_2"));
            g.setFinalExam(rs.getBigDecimal("final_exam"));
            g.setFinalScore(rs.getBigDecimal("final_score"));
            g.setStatus(rs.getString("status"));
            return g;
        }, studentNumber);
    }

    public Integer syncProbusRecord(
            String studentNumber,
            String firstNames,
            String lastNames,
            String email,
            String phone,
            String program,
            Integer campusId,
            String coursesJson
    ) {
        return jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_probus_sync(?, ?, ?, ?, ?, ?, ?, ?, ?)")) {
                cs.setString(1, studentNumber);
                cs.setString(2, firstNames);
                cs.setString(3, lastNames);
                cs.setString(4, email);
                cs.setString(5, phone);
                cs.setString(6, program);
                cs.setInt(7, campusId != null ? campusId : 1);
                cs.setString(8, coursesJson != null ? coursesJson : "[]");
                cs.registerOutParameter(9, Types.INTEGER);
                cs.execute();
                return cs.getInt(9);
            }
        });
    }
}
