package com.crimsonportal.academics.controller;

import com.crimsonportal.academics.model.GradeDto;
import com.crimsonportal.academics.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/academic/grades")
@CrossOrigin(origins = "*")
public class GradeController {

    private final StudentRepository repository;

    public GradeController(StudentRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> upsertGrade(@RequestBody GradeDto grade) {
        String status = repository.upsertGrade(grade);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Grade saved via stored procedure sp_grade_upsert");
        response.put("status", status);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/student/{studentNumber}")
    public ResponseEntity<List<GradeDto>> getByStudent(@PathVariable String studentNumber) {
        return ResponseEntity.ok(repository.listGradesByStudent(studentNumber));
    }
}
