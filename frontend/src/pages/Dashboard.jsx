
import React, {useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import "./Dashboard.css";
import AddWorkout from "./AddWorkout";

function Dashboard({ userId, onLogout }) {
    
    //checking
    //   const [message, setMessage] = useState("Connecting...");

//     useEffect(() => {

//         axios.get("http://localhost:8080/api/test")
//             .then(response => {
//                 setMessage(response.data);
//             })
//             .catch(error => {
//                 console.error("API Error:", error);
//                 setMessage("Backend connection failed!");
//             });

//     }, []);
//  return (
//         <div>
//             <h1>Workout Dashboard</h1>

//             <h3>Backend Response:</h3>

//             <p>{message}</p>
//         </div>
//     );


  const [activeTab, setActiveTab] = useState("Dashboard");

  //edit
   const [editingWorkoutId, setEditingWorkoutId] = useState(null);


// Store backend exercise data
    const [exercises, setExercises] = useState([]);

    // Loading status
    const [loading, setLoading] = useState(true);

    // Error message
    const [error, setError] = useState("");
  // Sample workout progress data

  //showing workout
  const [showAddWorkout, setShowAddWorkout] = useState(false);

    // Get exercises from Spring Boot
    useEffect(() => {

        axios.get("http://localhost:8080/api/exercises")

            .then(response => {
                console.log("Backend Data:", response.data);

                setExercises(response.data);
                setLoading(false);
            })

            .catch(error => {
                console.error("API Error:", error);

                setError("Unable to load exercises");
                setLoading(false);
            });

    }, []);

const [progressRefresh, setProgressRefresh] = useState(0);

  // Workout History from backend
const [history, setHistory] = useState([]);

// Weekly Summary from backend
const [weeklySummary, setWeeklySummary] = useState({
    workoutsCompleted: 0,
    exercisesCompleted: 0,
    totalReps: 0,
    durationMinutes: 0
});

// Exercise Progress from backend
const [progressData, setProgressData] = useState([]);

// Selected exercise for progress chart
const [selectedExercise, setSelectedExercise] = useState(1);


useEffect(() => {

    const fetchProgressData = async () => {
        try {
            console.log("Fetching progress for exercise:", selectedExercise);
            const response = await axios.get(
                `http://localhost:8080/api/workouts/progress/${selectedExercise}`,
                {
                     withCredentials: true
                }
            );
            
            console.log("Selected Exercise:", selectedExercise);
            console.log("Progress API Response:", response.data);
            setProgressData(response.data);
        } catch (error) {
            console.error("Progress API Error:", error);
            setProgressData([]);
        }
    };

    fetchProgressData();

}, [selectedExercise, progressRefresh]);


// API loading and error
const [dashboardLoading, setDashboardLoading] = useState(true);
const [dashboardError, setDashboardError] = useState("");


    const fetchDashboardData = async () => {
        try {
            setDashboardLoading(true);
            setDashboardError("");
            const [historyResponse, summaryResponse] =
                await Promise.all([
                   axios.get("http://localhost:8080/api/workouts/history", { withCredentials: true }),
                   axios.get("http://localhost:8080/api/workouts/weekly-summary", { withCredentials: true })
                ]);
            setHistory(historyResponse.data);
            setWeeklySummary(summaryResponse.data);

        } catch (error) {
            console.error("Dashboard API Error:", error);
            setDashboardError("Unable to load dashboard data");
        } finally {
            setDashboardLoading(false);
        }
    };
    useEffect(() => {
    fetchDashboardData();
}, []);

    

const [apiStatus, setApiStatus] = useState("Checking...");
const [apiStatusType, setApiStatusType] = useState("checking");


// Check backend connection
useEffect(() => {

    axios.get("http://localhost:8080/api/exercises")

        .then(response => {
            console.log("Backend Status Code:", response.status);

            setApiStatus("SUCCESS - Status Code: " + response.status);
            setApiStatusType("success");
        })

        .catch(error => {
            console.error("Backend Error:", error);

            setApiStatus("FAILED - Backend Not Reachable");
            setApiStatusType("failed");
        });

}, []);
     

const handleDelete = async (workoutId) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this workout?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        await axios.delete(
            `http://localhost:8080/api/workouts/${workoutId}`,
            {
                withCredentials: true
            }
        );

        alert("Workout deleted successfully!");

        await fetchDashboardData();
        setProgressRefresh(prev => prev + 1);

    } catch (error) {
        console.error("Delete error:", error.response?.data || error.message);

        alert(
            error.response?.data?.message ||
            "Failed to delete workout"
        );
    }
};

   

        const handleEdit = (item) => {
            setEditingWorkoutId(item.id);
            setActiveTab("Add Workout");
        };

  const renderContent = () => {
    switch (activeTab) {
    
case "Exercise Library":
    return (
        <div className="content-card">

            <h2>Exercise Library</h2>
            <p>Browse your exercises</p>

            {loading && <p>Loading exercises...</p>}
            {error && <p>{error}</p>}
            {!loading && !error && exercises.length === 0 && (
                <p>No exercises found. Add exercises to your database.</p>
            )}

            {!loading && !error && (
                <div className="exercise-grid">
                    {exercises.map((exercise) => (
                        <div className="exercise-card" key={exercise.id}>
                            <h3>{exercise.name}</h3>
                            <p>
                                Muscle Group: {exercise.muscleGroup}
                            </p>
                            <p>
                                Default Sets: {exercise.defaultSets ?? "Not specified"}
                            </p>
                            <p>
                                {exercise.description}
                            </p>
                       </div>
                    ))}
                </div>
            )}
        </div>
    );


case "Weekly Summary":
    return (
        <div className="content-card">
            <h2>Weekly Summary</h2>
            {dashboardLoading ? (
                <p>Loading weekly summary...</p>
            ) : dashboardError ? (
                <p>{dashboardError}</p>
            ) : (

                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>
                            {weeklySummary.workoutsCompleted}
                        </h3>
                        <p>Workouts Completed</p>
                    </div>

                    <div className="stat-card">
                        <h3>
                            {weeklySummary.exercisesCompleted}
                        </h3>
                        <p>Exercises Completed</p>
                    </div>

                    <div className="stat-card">
                        <h3>
                            {weeklySummary.totalReps}
                        </h3>
                        <p>Total Reps</p>
                    </div>

                    <div className="stat-card">
                        <h3>
                            {Math.floor(
                                weeklySummary.durationMinutes / 60
                            )}h{" "}
                            {weeklySummary.durationMinutes % 60}m
                        </h3>
                        <p>Workout Duration</p>
                    </div>
                </div>
            )}
        </div>

    );

    

case "History":
    return (
        <div className="content-card">
            <h2>Workout History</h2>
            {dashboardLoading && (
                <p>Loading workout history...</p>
            )}
            {dashboardError && (
                <p>{dashboardError}</p>
            )}
            {!dashboardLoading && !dashboardError && (
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Workout</th>
                            <th>Exercises</th>
                            <th>Duration</th>
                        </tr>
                    </thead>
                   
                    <tbody>
                        {history.length === 0 ? (
                            <tr>
                                <td colSpan="4">
                                    No workout history found.
                                </td>
                            </tr>
                        ) : (
                            history.map(item => (
                                <tr key={item.id}>
                                    <td>
                                        {item.date}
                                    </td>
                                    <td>
                                        {item.workout}
                                    </td>
                                    <td>
                                        {item.exercises.join(", ")}
                                    </td>
                                    <td>
                                        {item.duration} min
                                    </td>
                                     <td>
                                        <button onClick={() => handleEdit(item)}>
                                            Edit
                                        </button>

                                        <button onClick={() => handleDelete(item.id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                                
                            ))
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );


        case "Add Workout":
            return (
                <div className="content-card">
                    <AddWorkout
                        key={editingWorkoutId ?? "new-workout"}
                        editingWorkoutId={editingWorkoutId}
                        onCancel={() => {
                            setEditingWorkoutId(null);
                            setActiveTab("Dashboard");
                        }}
                        onWorkoutSaved={async () => {
                            setEditingWorkoutId(null);
                            await fetchDashboardData();
                            setProgressRefresh(prev => prev + 1);
                            setActiveTab("Dashboard");
                        }}
                    />
                </div>
            );

    // case "Add Workout":
    // return (
    //     <div className="content-card">
    //         <AddWorkout
    //             onCancel={() => setActiveTab("Dashboard")}
    //             onWorkoutSaved={async() => {
    //                 await fetchDashboardData();
    //                  setProgressRefresh(prev => prev + 1);
    //                 setActiveTab("Dashboard");
    //             }}
    //         />
    //     </div>
    // );

      default:
        return (
          <>
            <div className="welcome-section">
              <div>
                <h1>Welcome Back! 💪</h1>
                <p>Track your fitness journey and monitor your progress.</p>
              </div>
              <button className="primary-btn">
                + Log Workout
              </button>
            </div>

            <div className="stats-grid">

            <div className="stat-card">
                <span>🔥</span>
                <h2>{history.length}</h2>
                <p>Total Workouts</p>
            </div>

            <div className="stat-card">
                <span>🏋️</span>
                <h2>{exercises.length}</h2>
                <p>Exercises</p>
            </div>

            <div className="stat-card">
                    <span>📅</span>
                    <h2>{weeklySummary.workoutsCompleted}</h2>
                    <p>This Week</p>
            </div>

            <div className="stat-card">
                <span>⏱️</span>
                <h2>
                    {Math.floor(weeklySummary.durationMinutes / 60)}h{" "}
                    {weeklySummary.durationMinutes % 60}m
                </h2>
                <p>Total Duration This Week</p>
            </div>

</div>

            
<div className="content-card chart-card">
    <h2>Exercise Progress</h2>
    <p>Your maximum weight progress over time</p>
    <select
        value={selectedExercise}
        onChange={(e) =>
            setSelectedExercise(Number(e.target.value))
        }
    >
        {exercises.map(exercise => (
            <option
                key={exercise.id}
                value={exercise.id}
            >
                {exercise.name}
            </option>
        ))}
    </select>

    {progressData.length === 0 ? (
        <p>No progress data available for this exercise.</p>
    ) : (

        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#2563eb"
                    strokeWidth={3}
                    activeDot={{ r: 7 }}
                />
            </LineChart>
        </ResponsiveContainer>
    )}
</div>



<div className="content-card">
    <h2>Recent Workouts</h2>
    {history.slice(0, 3).map(item => (
        <div className="history-item" key={item.id}>
            <div>
                <h4>{item.workout}</h4>
                <p>{item.date}</p>
            </div>
            <span>{item.duration} min</span>
        </div>
    ))}
</div>

          </>
        );
    }
  };

  const menuItems = [
    "Dashboard",
    "Exercise Library",
    "Weekly Summary",
    "History",
    "Add Workout"
  ];

        
  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">Workout<span>Logger</span></h2>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeTab === item ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        
        <div className="sidebar-bottom">
          <p>Workout Logger</p>
          <small>Stay Strong 💪</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
           
             <div className={`api-status ${apiStatusType}`}>
                <span className="status-dot"></span>
                {apiStatus}
            </div>
        <header className="topbar">
            <h3>{activeTab}</h3>
            <div className="profile">
                <span>Welcome, {userId}</span>
                <div className="avatar">
                    {userId?.charAt(0).toUpperCase()}
                </div>

                <button
                    className="logout-btn"
                    onClick={onLogout}
                >
                    Logout
                </button>
            </div>
        </header>


        <section className="dashboard-content">
          {renderContent()}
        </section>
      </main>

    </div>
  );
}

export default Dashboard;
