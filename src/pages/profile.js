import React, { useEffect, useState } from "react";
import API from "../services/api";

function Profile() {
  const [posts, setPosts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [showBanner, setShowBanner] = useState(
    sessionStorage.getItem("hideProfileBanner") !== "true"
  );

  const token = localStorage.getItem("token");
  const user = token ? JSON.parse(atob(token.split(".")[1])) : null;

  // 🌙 DARK MODE
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  // ⏱ TIME FORMAT
  const formatTime = (date) => {
    const now = new Date();
    const postTime = new Date(date);

    const diff = Math.floor((now - postTime) / 1000);

    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + " min ago";
    if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";

    return Math.floor(diff / 86400) + " days ago";
  };

  // 🔐 PROTECT ROUTE
  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    }
  }, [token]);

  // 🔥 FETCH POSTS
  const fetchMyPosts = async () => {
    try {
      const res = await API.get("/posts/user");
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  // 🗑 DELETE
  const handleDelete = async (id) => {
    try {
      await API.delete(`/posts/${id}`);
      fetchMyPosts();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  // ✏️ UPDATE
  const handleUpdate = async (id) => {
    if (!editContent.trim()) return;

    try {
      await API.put(`/posts/${id}`, {
        content: editContent,
      });

      setEditId(null);
      setEditContent("");
      fetchMyPosts();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  return (
    <div
      className={`${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100"
      } min-h-screen py-6`}
    >
      <div className="max-w-xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6 px-2">
          <h1 className="text-2xl font-bold text-blue-500">
            👤 Profile
          </h1>

          <div className="flex gap-2">
            <button
              onClick={toggleTheme}
              className="bg-gray-700 text-white px-3 py-1 rounded"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>

            <button
              onClick={() => (window.location.href = "/feed")}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              Back
            </button>
          </div>
        </div>

        {/* USER CARD */}

        {!user?.isProfileComplete && showBanner && (
<div className="backdrop-blur-md bg-white/10 border border-white/20 text-white p-3 rounded-xl mb-4 flex justify-between items-center shadow-lg animate-fade-in">
          <span className="text-sm">
            ✨ Complete your profile to unlock full experience
          </span>

          <button
            onClick={() => {
              setShowBanner(false);
              sessionStorage.setItem("hideProfileBanner", "true");
            }}
            className="ml-4 text-white hover:text-gray-300"
          >
            ✖
          </button>
          
        </div>
        )}


        <div
          className={`${
            darkMode ? "bg-gray-800" : "bg-white"
          } p-5 rounded-xl shadow mb-6 text-center`}
        >
          <div className="w-16 h-16 mx-auto mb-2 bg-blue-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        
          <h2 className="text-xl font-semibold">
            {user?.name}
          </h2>
        
          {/* 🔥 NEW FIELDS */}
          {user?.profession && (
            <p className="text-sm text-blue-400 mt-1">
              💼 {user.profession}
            </p>
          )}

          {user?.bio && (
            <p className="text-sm text-gray-400 mt-2">
              {user.bio}
            </p>
          )}

          {/* 🔥 SKILLS */}
          {user?.skills?.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mt-3">
              {user.skills.map((skill, i) => (
                <span
                  key={i}
                  className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <p className="text-sm text-gray-400 mt-3">
            {posts.length} posts
          </p>
        </div>

        {/* EMPTY */}
        {posts.length === 0 && (
          <p className="text-center text-gray-400">
            📝 No posts yet
          </p>
        )}

        {/* POSTS */}
        {posts.map((post) => (
          <div
            key={post._id}
            className={`${
              darkMode ? "bg-gray-800" : "bg-white"
            } p-4 rounded-xl shadow mb-4`}
          >
            {/* USER INFO */}
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <p className="font-semibold">{user?.name}</p>
                <p className="text-xs text-gray-400">
                  {formatTime(post.createdAt)}
                </p>
              </div>
            </div>

            {/* CONTENT */}
            <p className="mb-2">{post.content}</p>

            {/* META */}
            <p className="text-sm text-gray-400">
              ❤️ {post.likes.length} likes
            </p>

            {/* ACTIONS */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => {
                  setEditId(post._id);
                  setEditContent(post.content);
                }}
                className="bg-yellow-500 px-3 py-1 rounded text-white"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(post._id)}
                className="bg-red-500 px-3 py-1 rounded text-white"
              >
                Delete
              </button>
            </div>

            {/* EDIT MODE */}
            {editId === post._id && (
              <div className="mt-3">
                <input
                  className={`w-full border rounded p-2 mb-2 ${
                    darkMode
                      ? "bg-gray-700 text-white border-gray-600"
                      : ""
                  }`}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />

                <button
                  onClick={() => handleUpdate(post._id)}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Save
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Profile;