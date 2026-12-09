import React, { useState } from "react";
import axios from "axios";
import "./Login.css";

function Login({ onLogin }) {

    const [isRegistering, setIsRegistering] = useState(false);

    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);


    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");
        setSuccess("");

        // Check confirm password
        if (isRegistering && password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {

            const url = isRegistering
                ? "http://localhost:8080/api/auth/register"
                : "http://localhost:8080/api/auth/login";

            const response = await axios.post(url, {
                userId: userId,
                password: password
            },
            {
                withCredentials: true
            }

        );

            if (isRegistering) {

                setSuccess("Account created successfully!");

            }

            // Open Dashboard
            onLogin(response.data.userId);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to connect to server"
            );

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="login-container">
            <div className="login-card">
                <h1>Workout<span>Logger</span></h1>
                <h2>
                    {isRegistering
                        ? "Create Your Account"
                        : "Welcome Back!"}
                </h2>

                <p>
                    {isRegistering
                        ? "Register to start your fitness journey."
                        : "Login to continue your fitness journey."}
                </p>


                <form onSubmit={handleSubmit}>
                    <label>User ID</label>
                    <input
                        type="text"
                        placeholder="Enter your user ID"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />

                    {isRegistering && (

                        <>
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                placeholder="Confirm your password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                                minLength={6}
                            />
                        </>
                    )}


                    {error && (
                        <p className="login-error">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="login-success">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isRegistering
                                ? "Create Account"
                                : "Login"}
                    </button>
                </form>

                <div className="register-link">

                    {isRegistering
                        ? "Already have an account?"
                        : "Don't have an account?"}

                    <button
                        type="button"
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setUserId("");
                            setPassword("");
                            setConfirmPassword("");
                            setError("");
                            setSuccess("");
                        }}
                    >
                        {isRegistering
                            ? "Login"
                            : "Create New Account"}
                    </button>

                </div>

            </div>

        </div>

    );
}

export default Login;
