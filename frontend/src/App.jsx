
import React, { useState } from "react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {

    const [loggedInUser, setLoggedInUser] = useState(
        localStorage.getItem("loggedInUser")
    );

    const handleLogin = (userId) => {

        localStorage.setItem("loggedInUser", userId);

        setLoggedInUser(userId);
    };

    const handleLogout = () => {

        localStorage.removeItem("loggedInUser");

        setLoggedInUser(null);
    };

    return (

        <>

            {loggedInUser ? (

                <Dashboard
                    userId={loggedInUser}
                    onLogout={handleLogout}
                />

            ) : (

                <Login onLogin={handleLogin} />

            )}

        </>

    );
}

export default App;
