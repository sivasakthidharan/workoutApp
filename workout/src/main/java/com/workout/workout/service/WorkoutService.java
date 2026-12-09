
package com.workout.workout.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workout.workout.dto.WorkoutDtos.*;
import com.workout.workout.model.*;
import com.workout.workout.repository.AppUserRepository;
import com.workout.workout.repository.ExerciseRepository;
import com.workout.workout.repository.WorkoutSessionRepository;

@Service
public class WorkoutService {

    private final WorkoutSessionRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;
    private final AppUserRepository userRepository;

    public WorkoutService(
            WorkoutSessionRepository workoutRepository,
            ExerciseRepository exerciseRepository,
            AppUserRepository userRepository) {

        this.workoutRepository = workoutRepository;
        this.exerciseRepository = exerciseRepository;
        this.userRepository = userRepository;
    }

    // 1. WORKOUT HISTORY
    @Transactional(readOnly = true)
    public List<HistoryItem> getHistory(String userId) {

        return workoutRepository
            .findAllByUser_UserIdOrderByWorkoutDateDesc(userId)
            .stream()
            .map(workout -> new HistoryItem(
                workout.getId(),
                workout.getWorkoutDate().toString(),
                workout.getWorkoutName(),
                workout.getDurationMinutes(),
                workout.getWorkoutExercises().stream()
                    .map(we -> we.getExercise().getName())
                    .toList()
            ))
            .toList();
    }

    // 2. WEEKLY SUMMARY
    @Transactional(readOnly = true)
    public WeeklySummary getWeeklySummary(String userId) {

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);

        var workouts = workoutRepository
            .findAllByUser_UserIdOrderByWorkoutDateDesc(userId)
            .stream()
            .filter(w ->
                !w.getWorkoutDate().isBefore(startDate)
                && !w.getWorkoutDate().isAfter(today)
            )
            .toList();

        long workoutCount = workouts.size();
        long exerciseCount = 0;
        long totalReps = 0;
        long totalDuration = 0;

        for (WorkoutSession workout : workouts) {

            totalDuration += workout.getDurationMinutes();

            for (WorkoutExercise exercise :
                    workout.getWorkoutExercises()) {

                exerciseCount++;

                for (WorkoutSet set : exercise.getSets()) {
                    totalReps += set.getReps();
                }
            }
        }

        return new WeeklySummary(
            workoutCount,
            exerciseCount,
            totalReps,
            totalDuration
        );
    }

    // 3. EXERCISE PROGRESS
    @Transactional(readOnly = true)
    public List<ProgressItem> getProgress(Long exerciseId,String userId) 
    
    {
        return workoutRepository
            .findAllByUser_UserIdOrderByWorkoutDateDesc(userId)
            .stream()
            .flatMap(workout ->
                workout.getWorkoutExercises().stream()
                    .filter(we ->
                        we.getExercise().getId().equals(exerciseId)
                    )
                    .map(we -> {

                        double maxWeight = we.getSets().stream()
                            .map(WorkoutSet::getWeightKg)
                            .mapToDouble(BigDecimal::doubleValue)
                            .max()
                            .orElse(0);

                        return new ProgressItem(
                            workout.getWorkoutDate().toString(),
                            maxWeight
                        );
                    })
            )
            .sorted((a, b) ->
                a.date().compareTo(b.date())
            )
            .toList();
    }

    // 4. SAVE NEW WORKOUT
    @Transactional
    public WorkoutSession saveWorkout(
            WorkoutRequest request,
            String userId) {

        // Find the logged-in user
        AppUser user = userRepository.findByUserId(userId)
            .orElseThrow(() ->
                new RuntimeException("User not found")
            );

        WorkoutSession workout = new WorkoutSession();

        // Assign workout to this user
        workout.setUser(user);

        workout.setWorkoutName(request.workoutName());
        workout.setWorkoutDate(request.workoutDate());
        workout.setDurationMinutes(request.durationMinutes());

        for (ExerciseRequest exerciseRequest : request.exercises()) {

            Exercise exercise = exerciseRepository
                .findById(exerciseRequest.exerciseId())
                .orElseThrow(() ->
                    new RuntimeException("Exercise not found")
                );

            WorkoutExercise workoutExercise = new WorkoutExercise();

            workoutExercise.setWorkoutSession(workout);
            workoutExercise.setExercise(exercise);

            for (SetRequest setRequest : exerciseRequest.sets()) {

                WorkoutSet set = new WorkoutSet();

                set.setSetNumber(setRequest.setNumber());

                set.setWeightKg(
                    BigDecimal.valueOf(setRequest.weightKg())
                );

                set.setReps(setRequest.reps());

                set.setWorkoutExercise(workoutExercise);

                workoutExercise.getSets().add(set);
            }

            workout.getWorkoutExercises().add(workoutExercise);
        }

        return workoutRepository.save(workout);
    }
    
    // delete history

		@Transactional
		public void deleteWorkout(Long workoutId, String userId) {
		
		    WorkoutSession workout = workoutRepository
		            .findByIdAndUser_UserId(workoutId, userId)
		            .orElseThrow(() ->
		                new RuntimeException("Workout not found")
		            );
		
		    workoutRepository.delete(workout);
		}
		

@Transactional(readOnly = true)
public WorkoutRequest getWorkoutById(Long workoutId, String userId) {

    WorkoutSession workout = workoutRepository
            .findByIdAndUser_UserId(workoutId, userId)
            .orElseThrow(() -> new RuntimeException("Workout not found"));

    List<ExerciseRequest> exercises =
            workout.getWorkoutExercises().stream()
            .map(we -> new ExerciseRequest(
                    we.getExercise().getId(),
                    we.getSets().stream()
                            .map(set -> new SetRequest(
                                    set.getSetNumber(),
                                    set.getWeightKg().doubleValue(),
                                    set.getReps()
                            ))
                            .toList()
            ))
            .toList();

    return new WorkoutRequest(
            workout.getWorkoutName(),
            workout.getWorkoutDate(),
            workout.getDurationMinutes(),
            exercises
    );
}


@Transactional
public WorkoutSession updateWorkout(
        Long workoutId,
        WorkoutRequest request,
        String userId) {

    WorkoutSession workout = workoutRepository
            .findByIdAndUser_UserId(workoutId, userId)
            .orElseThrow(() -> new RuntimeException("Workout not found"));

    workout.setWorkoutName(request.workoutName());
    workout.setWorkoutDate(request.workoutDate());
    workout.setDurationMinutes(request.durationMinutes());

    // Remove old exercises and sets
    workout.getWorkoutExercises().clear();

    // Add updated exercises and sets
    for (ExerciseRequest exerciseRequest : request.exercises()) {

        Exercise exercise = exerciseRepository
                .findById(exerciseRequest.exerciseId())
                .orElseThrow(() -> new RuntimeException("Exercise not found"));

        WorkoutExercise workoutExercise = new WorkoutExercise();

        workoutExercise.setWorkoutSession(workout);
        workoutExercise.setExercise(exercise);

        for (SetRequest setRequest : exerciseRequest.sets()) {

            WorkoutSet set = new WorkoutSet();

            set.setSetNumber(setRequest.setNumber());
            set.setWeightKg(
                    BigDecimal.valueOf(setRequest.weightKg())
            );
            set.setReps(setRequest.reps());
            set.setWorkoutExercise(workoutExercise);

            workoutExercise.getSets().add(set);
        }

        workout.getWorkoutExercises().add(workoutExercise);
    }

    return workoutRepository.save(workout);
}


}
