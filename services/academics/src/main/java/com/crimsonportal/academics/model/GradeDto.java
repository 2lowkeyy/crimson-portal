package com.crimsonportal.academics.model;

import java.math.BigDecimal;

public class GradeDto {
    private Integer enrollmentId;
    private String studentNumber;
    private String studentName;
    private String courseCode;
    private String courseName;
    private String term;
    private BigDecimal midterm1;
    private BigDecimal midterm2;
    private BigDecimal finalExam;
    private BigDecimal finalScore;
    private String status;

    public GradeDto() {}

    public Integer getEnrollmentId() { return enrollmentId; }
    public void setEnrollmentId(Integer enrollmentId) { this.enrollmentId = enrollmentId; }

    public String getStudentNumber() { return studentNumber; }
    public void setStudentNumber(String studentNumber) { this.studentNumber = studentNumber; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getCourseCode() { return courseCode; }
    public void setCourseCode(String courseCode) { this.courseCode = courseCode; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }

    public BigDecimal getMidterm1() { return midterm1; }
    public void setMidterm1(BigDecimal midterm1) { this.midterm1 = midterm1; }

    public BigDecimal getMidterm2() { return midterm2; }
    public void setMidterm2(BigDecimal midterm2) { this.midterm2 = midterm2; }

    public BigDecimal getFinalExam() { return finalExam; }
    public void setFinalExam(BigDecimal finalExam) { this.finalExam = finalExam; }

    public BigDecimal getFinalScore() { return finalScore; }
    public void setFinalScore(BigDecimal finalScore) { this.finalScore = finalScore; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
