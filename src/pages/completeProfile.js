import React, { useState, useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function CompleteProfile() {
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [profession, setProfession] = useState("");
  const [bio, setBio] = useState("");
  const [profilePic, setProfilePic] = useState("");

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const navigate = useNavigate();

  // 🔐 protect route
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  const handleSubmit = async () => {
    try {
      await API.put("/users/profile", {
        skills: skills ? skills.split(",").map(s => s.trim()) : [],
        interests: interests ? interests.split(",").map(i => i.trim()) : [],
        profession,
        bio,
        profilePic,
      });

      navigate("/feed");
    } catch (err) {
      console.log(err.response?.data);
      alert("Failed to update profile");
    }
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gray-100"} min-h-screen flex items-center justify-center`}>
      
      <div className={`${darkMode ? "bg-gray-800" : "bg-white"} p-8 rounded-2xl shadow-lg w-full max-w-md`}>

        {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-500">
            Complete Your Profile 🚀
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
          placeholder="Skills (React, Node...)"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          className="w-full border p-2 rounded mb-3"
        />

        <input
          placeholder="Interests (AI, Web3...)"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          className="w-full border p-2 rounded mb-3"
        />

        <select
          value={profession}
          onChange={(e) => setProfession(e.target.value)}
          className="w-full border p-2 rounded mb-3"
        >
          <option value="">Select Profession</option>
          <option>Student</option>
          <option>Developer</option>
          <option>Freelancer</option>
          <option>Entrepreneur</option>
        </select>

        <textarea
          placeholder="Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full border p-2 rounded mb-3"
        />

        <input
          placeholder="Profile Picture URL"
          value={profilePic}
          onChange={(e) => setProfilePic(e.target.value)}
          className="w-full border p-2 rounded mb-4"
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-2 rounded-lg"
        >
          Save Profile
        </button>

        <button
            onClick={() => navigate("/feed")}
            className="w-full mt-3 bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500"
        >
            Do it later
        </button>
      </div>
    </div>
  );
}

export default CompleteProfile;