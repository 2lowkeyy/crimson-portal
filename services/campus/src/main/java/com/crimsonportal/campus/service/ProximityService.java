package com.crimsonportal.campus.service;

import com.crimsonportal.campus.model.Campus;
import com.crimsonportal.campus.model.Classroom;
import com.crimsonportal.campus.model.ProximityDto;
import com.crimsonportal.campus.repository.ClassroomRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class ProximityService {

    private static final double EARTH_RADIUS_KM = 6371.0;
    private final ClassroomRepository repository;

    public ProximityService(ClassroomRepository repository) {
        this.repository = repository;
    }

    public double calculateHaversineDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS_KM * c;
    }

    public ProximityDto resolveNearestCampusAndClassrooms(double studentLat, double studentLng) {
        List<Campus> campuses = repository.listCampuses();
        if (campuses.isEmpty()) {
            return new ProximityDto(null, 0.0, 0.0, false, List.of());
        }

        Campus nearestCampus = null;
        double minDistanceKm = Double.MAX_VALUE;

        for (Campus campus : campuses) {
            double distKm = calculateHaversineDistanceKm(
                    studentLat, studentLng,
                    campus.getLatitude().doubleValue(), campus.getLongitude().doubleValue()
            );
            if (distKm < minDistanceKm) {
                minDistanceKm = distKm;
                nearestCampus = campus;
            }
        }

        double distanceMeters = Math.round(minDistanceKm * 1000.0 * 100.0) / 100.0;
        boolean insideCampus = distanceMeters <= 500.0;

        List<Classroom> classrooms = repository.listClassroomsByCampus(nearestCampus.getId());
        for (Classroom classroom : classrooms) {
            double distRoomKm = calculateHaversineDistanceKm(
                    studentLat, studentLng,
                    classroom.getLatitude().doubleValue(), classroom.getLongitude().doubleValue()
            );
            classroom.setDistanceMeters(Math.round(distRoomKm * 1000.0 * 10.0) / 10.0);
        }

        classrooms.sort(Comparator.comparing(Classroom::getDistanceMeters, Comparator.nullsLast(Comparator.naturalOrder())));

        return new ProximityDto(
                nearestCampus,
                Math.round(minDistanceKm * 100.0) / 100.0,
                distanceMeters,
                insideCampus,
                classrooms
        );
    }
}
