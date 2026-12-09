package com.workout.workout.dto;

import java.time.LocalDate;
import java.util.List;

public class WorkoutDtos {
	 public record HistoryItem(
		        Long id,
		        String date,
		        String workout,
		        Integer duration,
		        List<String> exercises
		    ) {}

		    public record WeeklySummary(
		        long workoutsCompleted,
		        long exercisesCompleted,
		        long totalReps,
		        long durationMinutes
		    ) {}

		    public record ProgressItem(
		        String date,
		        double weight
		    ) {}

		    public record SetRequest(
		        Integer setNumber,
		        Double weightKg,
		        Integer reps
		    ) {}

		    public record ExerciseRequest(
		        Long exerciseId,
		        List<SetRequest> sets
		    ) {}

		    public record WorkoutRequest(
		        String workoutName,
		        LocalDate workoutDate,
		        Integer durationMinutes,
		        List<ExerciseRequest> exercises
		    ) {}
}
