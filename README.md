# workoutApp
Workout Logger using React, Spring Boot and PostgreSQL
# Workout Logger

A full-stack workout tracking application built using React.js, Spring Boot, and PostgreSQL.

## 1. Technologies Used

### Frontend
- React.js
- Vite
- Axios
- Recharts
- CSS

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- REST APIs
- Maven

### Database
- PostgreSQL

## 2. Project Structure

```text
workout-logger/
├── backend(workout)/
├── frontend/
├── database/
├── README.md
└── .gitignore
```

## 3. Prerequisites

Install the following software:

- Java 21 or compatible version
- PostgreSQL
- Git
- VS Code
- Eclipse

## 4. Database Setup

1. Start PostgreSQL.
2. Create a database named `workout`.
3. Run the SQL schema or database initialization scripts provided in the `database` folder.
4. Configure the database connection using the backend environment variables.

## 5. Environment Variables

Create your local environment configuration using `.env.example` as a reference.

Never commit real passwords or secrets.

Example backend configuration:

```properties
DB_URL=jdbc:postgresql://localhost:5432/workout
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

Example frontend configuration:

```env
VITE_API_URL=http://localhost:8080
```

## 6. Run the Backend

Open a terminal inside the `backend` folder.

```bash
mvn spring-boot:run
```

Backend URL:

`http://localhost:8080`

## 7. Run the Frontend

Open another terminal inside the `frontend` folder.

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 8. Test Account

Demo account:

- Username: `demo`
- Password: `123456`

Users can also register a new account through the application.

The current application uses a standard user account; separate admin or other roles are not implemented.

## 9. Main Features

- User registration and login
- Exercise library
- Add workout sessions
- Record multiple exercises and sets
- Record weight and repetitions
- View workout history
- Edit workout sessions
- Delete workout sessions
- Weekly workout summary
- Exercise progress chart
- User-specific workout data

## 10. API Overview

Base URL: `http://localhost:8080`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| GET | `/api/exercises` | Get exercise library |
| GET | `/api/workouts/history` | Get logged-in user's workout history |
| GET | `/api/workouts/weekly-summary` | Get weekly summary |
| GET | `/api/workouts/progress/{exerciseId}` | Get exercise progress |
| POST | `/api/workouts` | Add workout |
| GET | `/api/workouts/{id}` | Get workout details |
| PUT | `/api/workouts/{id}` | Update workout |
| DELETE | `/api/workouts/{id}` | Delete workout |

Workout APIs require an authenticated session.

## 11. Database Design

Main tables:

- `app_users` – stores user account information.
- `exercises` – stores available exercises.
- `workout_sessions` – stores workout session details and references the user.
- `workout_exercises` – connects workout sessions with exercises.
- `workout_sets` – stores weight, repetitions, and set number for each workout exercise.

Relationships:

- One user can have many workout sessions.
- One workout session can contain many workout exercises.
- One exercise can be used in many workout sessions.
- One workout exercise can contain many sets.

## 12. Assumptions

- Each registered user manages their own workout sessions.
- The exercise library is shared by all users.
- Workout duration is entered in minutes.
- Weight is recorded in kilograms.
- Repetitions and set numbers are entered as whole numbers.

## 13. Key Design Decisions

- React.js is used to create the user interface.
- Spring Boot provides REST APIs.
- PostgreSQL stores application data.
- Spring Data JPA manages database operations.
- Passwords are stored using BCrypt hashing.
- HTTP sessions are used to maintain user login state.
- Workout queries are filtered by the logged-in user to protect user-specific records.

## 14. Future Improvements

- Add custom exercises for individual users.
- Add workout templates.
- Add more detailed progress reports.
- Improve form validation and error handling.
- Add deployment and automated testing.
- Add additional fitness statistics.

## 15. AI Tool Usage Declaration

AI assistants, including ChatGPT, were used for learning, debugging, understanding errors, and guidance during development.

The final implementation was reviewed and tested by me. I am prepared to explain the project structure, code, API endpoints, database relationships, and design decisions.


Table       	       Purpose
app_users	           Stores registered user details and hashed passwords.
exercises   	        Stores the exercise library, such as Bench Press and Squats.
workout_sessions	    Stores workout name, date, duration and user reference.
workout_exercises	    Connects workout sessions with selected exercises.
workout_sets	        Stores set number, weight (kg) and repetitions.


1. Foreign key relationships
Child table          	Foreign key column    	References (parent table)
workout_sessions	    user_id                	app_users(id)
workout_exercises    	workout_session_id     	workout_sessions(id)
workout_exercises    	exercise_id             	exercises(id)
workout_sets	         workout_exercise_id	  workout_exercises(id)
