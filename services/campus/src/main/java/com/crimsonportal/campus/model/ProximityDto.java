package com.crimsonportal.campus.model;

import java.util.List;

public class ProximityDto {
    private Campus nearestCampus;
    private Double distanceKilometers;
    private Double distanceMeters;
    private Boolean insideCampus;
    private List<Classroom> nearbyClassrooms;

    public ProximityDto() {}

    public ProximityDto(Campus nearestCampus, Double distanceKilometers, Double distanceMeters, Boolean insideCampus, List<Classroom> nearbyClassrooms) {
        this.nearestCampus = nearestCampus;
        this.distanceKilometers = distanceKilometers;
        this.distanceMeters = distanceMeters;
        this.insideCampus = insideCampus;
        this.nearbyClassrooms = nearbyClassrooms;
    }

    public Campus getNearestCampus() { return nearestCampus; }
    public void setNearestCampus(Campus nearestCampus) { this.nearestCampus = nearestCampus; }

    public Double getDistanceKilometers() { return distanceKilometers; }
    public void setDistanceKilometers(Double distanceKilometers) { this.distanceKilometers = distanceKilometers; }

    public Double getDistanceMeters() { return distanceMeters; }
    public void setDistanceMeters(Double distanceMeters) { this.distanceMeters = distanceMeters; }

    public Boolean getInsideCampus() { return insideCampus; }
    public void setInsideCampus(Boolean insideCampus) { this.insideCampus = insideCampus; }

    public List<Classroom> getNearbyClassrooms() { return nearbyClassrooms; }
    public void setNearbyClassrooms(List<Classroom> nearbyClassrooms) { this.nearbyClassrooms = nearbyClassrooms; }
}
