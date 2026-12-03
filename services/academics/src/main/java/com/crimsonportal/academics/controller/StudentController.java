package com.crimsonportal.academics.controller;

import com.crimsonportal.academics.model.Student;
import com.crimsonportal.academics.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/academic/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Student student) {
        Integer id = repository.createStudent(student);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Student registered via stored procedure sp_student_create");
        response.put("id", id);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<Student>> list() {
        return ResponseEntity.ok(repository.listStudents());
    }

    @GetMapping("/{studentNumber}")
    public ResponseEntity<Student> getByStudentNumber(@PathVariable String studentNumber) {
        return repository.findByStudentNumber(studentNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, String>> update(@PathVariable Integer id, @RequestBody Student student) {
        student.setId(id);
        repository.updateStudent(student);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Student updated via stored procedure sp_student_update");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        repository.deleteStudent(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Student deactivated via stored procedure sp_student_delete");
        return ResponseEntity.ok(response);
    }
}
