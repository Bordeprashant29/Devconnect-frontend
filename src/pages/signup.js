import React, { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");           // ✅ NEW
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState(""); // ✅ NEW
  const [birthdate, setBirthdate] = useState("");   // ✅ NEW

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

  const handleSignup = async () => {
    try {
      // 🔒 validation
      if (!name || !email || !password || !confirmPassword || !birthdate) {
        alert("All fields are required");
        return;
      }

      if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      setLoading(true);

      await API.post("/auth/signup", {
        name,
        email,
        password,
        birthdate,
      });

      alert("Signup successful 🎉");
      navigate("/");
    } catch (err) {
      console.log(err.response?.data);
      alert(err.response?.data?.message || "Signup failed");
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
            Create Account 🚀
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
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`w-full border rounded-lg p-2 mb-3 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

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
          type="date"
          value={birthdate}
          onChange={(e) => setBirthdate(e.target.value)}
          className={`w-full border rounded-lg p-2 mb-3 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`w-full border rounded-lg p-2 mb-3 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={`w-full border rounded-lg p-2 mb-4 ${
            darkMode ? "bg-gray-700 text-white border-gray-600" : ""
          }`}
        />

        {/* BUTTON */}
        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
        >
          {loading ? "Creating..." : "Sign Up"}
        </button>

        {/* NAVIGATION */}
        <p className="text-sm text-center mt-4">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-blue-500 cursor-pointer"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default Signup;