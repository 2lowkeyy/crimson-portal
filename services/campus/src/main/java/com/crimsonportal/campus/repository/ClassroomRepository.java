package com.crimsonportal.campus.repository;

import com.crimsonportal.campus.model.Campus;
import com.crimsonportal.campus.model.Classroom;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.Types;
import java.util.List;

@Repository
public class ClassroomRepository {

    private final JdbcTemplate jdbcTemplate;

    public ClassroomRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Campus> listCampuses() {
        String sql = "SELECT id, code, name, address, latitude, longitude, phone FROM campuses WHERE active = TRUE";
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Campus(
                rs.getInt("id"),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("address"),
                rs.getBigDecimal("latitude"),
                rs.getBigDecimal("longitude"),
                rs.getString("phone")
        ));
    }

    public List<Classroom> listClassroomsByCampus(Integer campusId) {
        String sql = "SELECT * FROM sp_classrooms_by_campus(?)";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Classroom c = new Classroom();
            c.setId(rs.getInt("classroom_id"));
            c.setCode(rs.getString("classroom_code"));
            c.setName(rs.getString("classroom_name"));
            c.setFloor(rs.getInt("floor"));
            c.setCapacity(rs.getInt("capacity"));
            c.setRoomType(rs.getString("room_type"));
            c.setLatitude(rs.getBigDecimal("latitude"));
            c.setLongitude(rs.getBigDecimal("longitude"));
            c.setBuildingName(rs.getString("building_name"));
            c.setCampusName(rs.getString("campus_name"));
            return c;
        }, campusId);
    }

    public Integer createClassroom(Classroom classroom) {
        return jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_classroom_create(?, ?, ?, ?, ?, ?, ?, ?, ?)")) {
                cs.setInt(1, classroom.getBuildingId());
                cs.setString(2, classroom.getCode());
                cs.setString(3, classroom.getName());
                cs.setInt(4, classroom.getFloor());
                cs.setInt(5, classroom.getCapacity());
                cs.setString(6, classroom.getRoomType());
                cs.setBigDecimal(7, classroom.getLatitude());
                cs.setBigDecimal(8, classroom.getLongitude());
                cs.registerOutParameter(9, Types.INTEGER);
                cs.execute();
                return cs.getInt(9);
            }
        });
    }

    public void updateClassroom(Classroom classroom) {
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_classroom_update(?, ?, ?, ?, ?, ?, ?)")) {
                cs.setInt(1, classroom.getId());
                cs.setString(2, classroom.getName());
                cs.setInt(3, classroom.getFloor());
                cs.setInt(4, classroom.getCapacity());
                cs.setString(5, classroom.getRoomType());
                cs.setBigDecimal(6, classroom.getLatitude());
                cs.setBigDecimal(7, classroom.getLongitude());
                cs.execute();
                return null;
            }
        });
    }

    public void deleteClassroom(Integer id) {
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL sp_classroom_delete(?)")) {
                cs.setInt(1, id);
                cs.execute();
                return null;
            }
        });
    }
}
