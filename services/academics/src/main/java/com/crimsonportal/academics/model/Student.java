package com.crimsonportal.academics.model;

public class Student {
    private Integer id;
    private String studentNumber;
    private String firstNames;
    private String lastNames;
    private String email;
    private String phone;
    private String program;
    private Integer campusId;
    private String campusName;
    private Boolean active;

    public Student() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getStudentNumber() { return studentNumber; }
    public void setStudentNumber(String studentNumber) { this.studentNumber = studentNumber; }

    public String getFirstNames() { return firstNames; }
    public void setFirstNames(String firstNames) { this.firstNames = firstNames; }

    public String getLastNames() { return lastNames; }
    public void setLastNames(String lastNames) { this.lastNames = lastNames; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }

    public Integer getCampusId() { return campusId; }
    public void setCampusId(Integer campusId) { this.campusId = campusId; }

    public String getCampusName() { return campusName; }
    public void setCampusName(String campusName) { this.campusName = campusName; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
