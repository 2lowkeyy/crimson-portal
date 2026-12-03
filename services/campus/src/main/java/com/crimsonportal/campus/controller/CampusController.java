package com.crimsonportal.campus.controller;

import com.crimsonportal.campus.model.Campus;
import com.crimsonportal.campus.model.Classroom;
import com.crimsonportal.campus.model.ProximityDto;
import com.crimsonportal.campus.repository.ClassroomRepository;
import com.crimsonportal.campus.service.ProximityService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/campus")
@CrossOrigin(origins = "*")
public class CampusController {

    private final ClassroomRepository repository;
    private final ProximityService proximityService;

    public CampusController(ClassroomRepository repository, ProximityService proximityService) {
        this.repository = repository;
        this.proximityService = proximityService;
    }

    @GetMapping("/campuses")
    public ResponseEntity<List<Campus>> listCampuses() {
        return ResponseEntity.ok(repository.listCampuses());
    }

    @GetMapping("/campuses/{campusId}/classrooms")
    public ResponseEntity<List<Classroom>> listClassroomsByCampus(@PathVariable Integer campusId) {
        return ResponseEntity.ok(repository.listClassroomsByCampus(campusId));
    }

    @GetMapping("/proximity")
    public ResponseEntity<ProximityDto> calculateProximity(
            @RequestParam double lat,
            @RequestParam(name = "lng", required = false) Double lng,
            @RequestParam(name = "lon", required = false) Double lon
    ) {
        double longitude = lng != null ? lng : (lon != null ? lon : 0.0);
        return ResponseEntity.ok(proximityService.resolveNearestCampusAndClassrooms(lat, longitude));
    }

    @PostMapping("/classrooms")
    public ResponseEntity<Map<String, Object>> createClassroom(@RequestBody Classroom classroom) {
        Integer id = repository.createClassroom(classroom);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Classroom created via stored procedure sp_classroom_create");
        response.put("id", id);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/classrooms/{id}")
    public ResponseEntity<Map<String, String>> updateClassroom(@PathVariable Integer id, @RequestBody Classroom classroom) {
        classroom.setId(id);
        repository.updateClassroom(classroom);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Classroom updated via stored procedure sp_classroom_update");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/classrooms/{id}")
    public ResponseEntity<Map<String, String>> deleteClassroom(@PathVariable Integer id) {
        repository.deleteClassroom(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Classroom deactivated via stored procedure sp_classroom_delete");
        return ResponseEntity.ok(response);
    }
}
