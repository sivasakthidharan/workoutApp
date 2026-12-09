
package com.workout.workout.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.workout.workout.dto.WorkoutDtos.*;
import com.workout.workout.model.WorkoutSession;
import com.workout.workout.service.WorkoutService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/workouts")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class WorkoutController {

    private final WorkoutService workoutService;

    public WorkoutController(WorkoutService workoutService) {
        this.workoutService = workoutService;
    }

    // CHECK LOGGED-IN USER
    private String getLoggedInUser(HttpSession session) {
        return (String) session.getAttribute("loggedInUserId");
    }

    // GET WORKOUT HISTORY
    @GetMapping("/history")
    public ResponseEntity<?> getHistory(HttpSession session) {

        String userId = getLoggedInUser(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first"));
        }

        return ResponseEntity.ok(workoutService.getHistory(userId));
    }

    // GET WEEKLY SUMMARY
    @GetMapping("/weekly-summary")
    public ResponseEntity<?> getWeeklySummary(HttpSession session) {

        String userId = getLoggedInUser(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first"));
        }

        return ResponseEntity.ok(workoutService.getWeeklySummary(userId));
    }

    // GET EXERCISE PROGRESS
    @GetMapping("/progress/{exerciseId}")
    public ResponseEntity<?> getProgress(
            @PathVariable Long exerciseId,
            HttpSession session) {

        String userId = getLoggedInUser(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first"));
        }

        return ResponseEntity.ok(
                workoutService.getProgress(exerciseId, userId)
        );
    }

    // SAVE WORKOUT
    @PostMapping
    public ResponseEntity<?> saveWorkout(
            @RequestBody WorkoutRequest request,
            HttpSession session) {

        String userId = getLoggedInUser(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first"));
        }

        WorkoutSession savedWorkout =
                workoutService.saveWorkout(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedWorkout);
    }
    
    //delete history

		@DeleteMapping("/{id}")
		public ResponseEntity<?> deleteWorkout(
		        @PathVariable Long id,
		        HttpSession session) {
		
		    String userId = getLoggedInUser(session);
		
		    if (userId == null) {
		        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
		                .body(Map.of("message", "Please login first"));
		    }
		
		    workoutService.deleteWorkout(id, userId);
		
		    return ResponseEntity.ok(
		            Map.of("message", "Workout deleted successfully")
		    );
		}
		
		

			@GetMapping("/{id}")
			public ResponseEntity<?> getWorkoutById(
			        @PathVariable Long id,
			        HttpSession session) {
			
			    String userId = getLoggedInUser(session);
			
			    if (userId == null) {
			        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
			                .body(Map.of("message", "Please login first"));
			    }
			
			    return ResponseEntity.ok(
			            workoutService.getWorkoutById(id, userId)
			    );
			}
			
			
			@PutMapping("/{id}")
			public ResponseEntity<?> updateWorkout(
			        @PathVariable Long id,
			        @RequestBody WorkoutRequest request,
			        HttpSession session) {
			
			    String userId = getLoggedInUser(session);
			
			    if (userId == null) {
			        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
			                .body(Map.of("message", "Please login first"));
			    }
			
			    workoutService.updateWorkout(id, request, userId);
			
			    return ResponseEntity.ok(
			            Map.of("message", "Workout updated successfully")
			    );
			}
			

}
