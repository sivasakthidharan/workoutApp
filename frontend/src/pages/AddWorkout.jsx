
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AddWorkout.css";

function AddWorkout({ onWorkoutSaved, onCancel, editingWorkoutId }) {

    const isEditing = editingWorkoutId != null;

    const [workoutName, setWorkoutName] = useState("");
    const [workoutDate, setWorkoutDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [duration, setDuration] = useState(60);
    const [exerciseLibrary, setExerciseLibrary] = useState([]);

    const [selectedExercises, setSelectedExercises] = useState([
        {
            exerciseId: "",
            sets: [
                { setNumber: 1, weightKg: "", reps: "" }
            ]
        }
    ]);

    const [loadingWorkout, setLoadingWorkout] = useState(false);

    // Load exercise library
    useEffect(() => {
        axios.get("http://localhost:8080/api/exercises")
            .then(response => {
                setExerciseLibrary(response.data);
            })
            .catch(error => {
                console.error("Error loading exercises:", error);
            });
    }, []);

    // If editing, load the existing workout
    useEffect(() => {
        if (!isEditing) return;

        const loadWorkout = async () => {
            try {
                setLoadingWorkout(true);

                const response = await axios.get(
                    `http://localhost:8080/api/workouts/${editingWorkoutId}`,
                    { withCredentials: true }
                );

                const workout = response.data;

                setWorkoutName(workout.workoutName);
                setWorkoutDate(workout.workoutDate);
                setDuration(workout.durationMinutes);

                setSelectedExercises(
                    workout.exercises.map(exercise => ({
                        exerciseId: String(exercise.exerciseId),
                        sets: exercise.sets.map(set => ({
                            setNumber: set.setNumber,
                            weightKg: String(set.weightKg),
                            reps: String(set.reps)
                        }))
                    }))
                );

            } catch (error) {
                console.error("Error loading workout:", error);
                alert("Unable to load workout details");
            } finally {
                setLoadingWorkout(false);
            }
        };

        loadWorkout();
    }, [editingWorkoutId]);

    // Add another exercise
    const addExercise = () => {
        setSelectedExercises([
            ...selectedExercises,
            {
                exerciseId: "",
                sets: [
                    { setNumber: 1, weightKg: "", reps: "" }
                ]
            }
        ]);
    };

    // Remove an exercise
    const removeExercise = (exerciseIndex) => {
        setSelectedExercises(
            selectedExercises.filter((_, index) => index !== exerciseIndex)
        );
    };

    // Select exercise
    const handleExerciseChange = (index, exerciseId) => {
        const updated = [...selectedExercises];
        updated[index] = {
            ...updated[index],
            exerciseId
        };
        setSelectedExercises(updated);
    };

    // Add another set
    const addSet = (exerciseIndex) => {
        const updated = [...selectedExercises];
        const nextSetNumber = updated[exerciseIndex].sets.length + 1;

        updated[exerciseIndex] = {
            ...updated[exerciseIndex],
            sets: [
                ...updated[exerciseIndex].sets,
                {
                    setNumber: nextSetNumber,
                    weightKg: "",
                    reps: ""
                }
            ]
        };

        setSelectedExercises(updated);
    };

    // Update set weight or reps
    const handleSetChange = (exerciseIndex, setIndex, field, value) => {
        const updated = [...selectedExercises];
        const updatedSets = [...updated[exerciseIndex].sets];

        updatedSets[setIndex] = {
            ...updatedSets[setIndex],
            [field]: value
        };

        updated[exerciseIndex] = {
            ...updated[exerciseIndex],
            sets: updatedSets
        };

        setSelectedExercises(updated);
    };

    // Remove a set
    const removeSet = (exerciseIndex, setIndex) => {
        const updated = [...selectedExercises];

        updated[exerciseIndex] = {
            ...updated[exerciseIndex],
            sets: updated[exerciseIndex].sets
                .filter((_, index) => index !== setIndex)
                .map((set, index) => ({
                    ...set,
                    setNumber: index + 1
                }))
        };

        setSelectedExercises(updated);
    };

    // Save new workout or update existing workout
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!workoutName.trim()) {
            alert("Please enter workout name");
            return;
        }

        if (
            selectedExercises.length === 0 ||
            selectedExercises.some(exercise =>
                !exercise.exerciseId ||
                exercise.sets.length === 0 ||
                exercise.sets.some(set =>
                    set.weightKg === "" ||
                    set.reps === "" ||
                    Number(set.weightKg) < 0 ||
                    Number(set.reps) < 1
                )
            )
        ) {
            alert("Please complete all exercise and set details");
            return;
        }

        const workoutData = {
            workoutName: workoutName,
            workoutDate: workoutDate,
            durationMinutes: Number(duration),
            exercises: selectedExercises.map(exercise => ({
                exerciseId: Number(exercise.exerciseId),
                sets: exercise.sets.map(set => ({
                    setNumber: Number(set.setNumber),
                    weightKg: Number(set.weightKg),
                    reps: Number(set.reps)
                }))
            }))
        };

        try {
            if (isEditing) {
                await axios.put(
                    `http://localhost:8080/api/workouts/${editingWorkoutId}`,
                    workoutData,
                    { withCredentials: true }
                );

                alert("Workout updated successfully!");
            } else {
                await axios.post(
                    "http://localhost:8080/api/workouts",
                    workoutData,
                    { withCredentials: true }
                );

                alert("Workout saved successfully!");
            }

            if (onWorkoutSaved) {
                onWorkoutSaved();
            }

        } catch (error) {
            console.error(
                "Workout save/update error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                (isEditing
                    ? "Failed to update workout"
                    : "Failed to save workout")
            );
        }
    };

    if (loadingWorkout) {
        return <p>Loading workout details...</p>;
    }

    return (
        <div className="add-workout">

            <h2>{isEditing ? "Edit Workout" : "Add New Workout"}</h2>

            <form onSubmit={handleSubmit}>

                <label>Workout Name</label>
                <input
                    type="text"
                    value={workoutName}
                    onChange={e => setWorkoutName(e.target.value)}
                    placeholder="Example: Chest Day"
                    required
                />

                <label>Workout Date</label>
                <input
                    type="date"
                    value={workoutDate}
                    onChange={e => setWorkoutDate(e.target.value)}
                    required
                />

                <label>Duration (Minutes)</label>
                <input
                    type="number"
                    min="1"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    required
                />

                <hr />

                {selectedExercises.map((exercise, exerciseIndex) => (
                    <div className="exercise-card" key={exerciseIndex}>

                        <h3>Exercise {exerciseIndex + 1}</h3>

                        <label>Select Exercise</label>
                        <select
                            value={exercise.exerciseId}
                            onChange={e =>
                                handleExerciseChange(
                                    exerciseIndex,
                                    e.target.value
                                )
                            }
                            required
                        >
                            <option value="">Choose Exercise</option>

                            {exerciseLibrary.map(item => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        {exercise.sets.map((set, setIndex) => (
                            <div className="set-row" key={setIndex}>

                                <h4>Set {set.setNumber}</h4>

                                <label>Weight (kg)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={set.weightKg}
                                    onChange={e =>
                                        handleSetChange(
                                            exerciseIndex,
                                            setIndex,
                                            "weightKg",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <label>Reps</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={set.reps}
                                    onChange={e =>
                                        handleSetChange(
                                            exerciseIndex,
                                            setIndex,
                                            "reps",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                {exercise.sets.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeSet(exerciseIndex, setIndex)
                                        }
                                    >
                                        Remove Set
                                    </button>
                                )}

                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={() => addSet(exerciseIndex)}
                        >
                            + Add Set
                        </button>

                        {selectedExercises.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeExercise(exerciseIndex)}
                            >
                                Remove Exercise
                            </button>
                        )}

                    </div>
                ))}

                <button type="button" onClick={addExercise}>
                    + Add Exercise
                </button>

                <hr />

                <button type="submit">
                    {isEditing ? "Update Workout" : "Save Workout"}
                </button>

                {onCancel && (
                    <button type="button" onClick={onCancel}>
                        Cancel
                    </button>
                )}

            </form>
        </div>
    );
}

export default AddWorkout;
