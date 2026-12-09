package com.workout.workout.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.workout.workout.model.Exercise;
import com.workout.workout.repository.ExerciseRepository;

@Service
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;

    // Constructor injection
    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    // Get all exercises
    public List<Exercise> getAllExercises() {
        return exerciseRepository.findAll();
    }

    // Get exercise by ID
    public Exercise getExerciseById(Long id) {
        return exerciseRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Exercise not found: " + id));
    }

    // Add exercise
    public Exercise addExercise(Exercise exercise) {
        return exerciseRepository.save(exercise);
    }

    // Update exercise
    public Exercise updateExercise(Long id, Exercise updatedExercise) {

        Exercise existingExercise = getExerciseById(id);

        existingExercise.setName(updatedExercise.getName());
        existingExercise.setMuscleGroup(updatedExercise.getMuscleGroup());
        existingExercise.setDefaultSets(updatedExercise.getDefaultSets());
        existingExercise.setDescription(updatedExercise.getDescription());

        return exerciseRepository.save(existingExercise);
    }

    // Delete exercise
    public void deleteExercise(Long id) {
        if (!exerciseRepository.existsById(id)) {
            throw new RuntimeException("Exercise not found: " + id);
        }

        exerciseRepository.deleteById(id);
    }
}
