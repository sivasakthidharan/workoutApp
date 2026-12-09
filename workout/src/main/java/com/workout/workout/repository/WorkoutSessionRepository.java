
package com.workout.workout.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.workout.workout.model.WorkoutSession;

public interface WorkoutSessionRepository
        extends JpaRepository<WorkoutSession, Long> {

    // Get workouts belonging to a particular user
    List<WorkoutSession> findAllByUser_UserIdOrderByWorkoutDateDesc(
            String userId
    );

    // Find a particular workout belonging to a particular user
    Optional<WorkoutSession> findByIdAndUser_UserId(
            Long id,
            String userId
    );
}
