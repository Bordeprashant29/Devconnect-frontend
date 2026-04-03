import React, { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");   // ✅ changed
  const [password, setPassword] = useState("");


  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  const handleLogin = async () => {

    try {
      setLoading(true);

      const res = await API.post("/auth/login", {
        email,     // ✅ changed
        password,
      });

      const token = res.data.token;

      localStorage.setItem("token", token);

      sessionStorage.removeItem("hideProfileBanner");


      // 🔥 decode token
      const user = JSON.parse(atob(token.split(".")[1]));

      // 🚀 smart redirect
      if (!user.isProfileComplete) {
        navigate("/complete-profile");
      } else {
        navigate("/feed");
      }

    } catch (err) {
      console.error(err.response?.data);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gray-100"} min-h-screen flex items-center justify-center`}>
      
      <div className={`${darkMode ? "bg-gray-800" : "bg-white"} p-8 rounded-2xl shadow-lg w-full max-w-sm`}>

        {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-500">
            DevConnect 🔥
          </h2>

          <button
            onClick={toggleTheme}
            className="bg-gray-700 text-white px-2 py-1 rounded"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>

        {/* INPUTS */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`w-full border rounded-lg p-2 mb-3 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleLogin();
          }}
          className={`w-full border rounded-lg p-2 mb-4 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

        {/* BUTTON */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* SIGNUP LINK */}
        <p className="text-sm text-center mt-4">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            className="text-blue-500 cursor-pointer"
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );

}

export default Login;