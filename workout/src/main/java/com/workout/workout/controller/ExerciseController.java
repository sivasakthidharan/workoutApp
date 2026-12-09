package com.workout.workout.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.workout.workout.model.Exercise;
import com.workout.workout.service.ExerciseService;

@RestController
@RequestMapping("/api/exercises")
@CrossOrigin(origins = "http://localhost:5173")
public class ExerciseController {

    private final ExerciseService exerciseService;

    // Constructor injection
    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    // GET all exercises
    @GetMapping
    public List<Exercise> getAllExercises() {
        return exerciseService.getAllExercises();
    }

    // GET exercise by ID
    @GetMapping("/{id}")
    public Exercise getExerciseById(@PathVariable Long id) {
        return exerciseService.getExerciseById(id);
    }

    // POST - Add exercise
    @PostMapping
    public Exercise addExercise(@RequestBody Exercise exercise) {
        return exerciseService.addExercise(exercise);
    }

    // PUT - Update exercise
    @PutMapping("/{id}")
    public Exercise updateExercise(
            @PathVariable Long id,
            @RequestBody Exercise exercise) {

        return exerciseService.updateExercise(id, exercise);
    }

    // DELETE - Delete exercise
    @DeleteMapping("/{id}")
    public String deleteExercise(@PathVariable Long id) {
        exerciseService.deleteExercise(id);

        return "Exercise deleted successfully";
    }
}

