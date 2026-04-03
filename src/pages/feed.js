import React, { useEffect, useState } from "react";
import API from "../services/api";

function Feed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [page, setPage] = useState(1);
  const [commentText, setCommentText] = useState({});
  const [showBanner, setShowBanner] = useState(
    sessionStorage.getItem("hideProfileBanner") !== "true"
  );

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const [postType, setPostType] = useState("text");
  const [tags, setTags] = useState("");

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  const formatTime = (date) => {
    const now = new Date();
    const postTime = new Date(date);

    const diff = Math.floor((now - postTime) / 1000);

    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + " min ago";
    if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";

    return Math.floor(diff / 86400) + " days ago";
  };

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) window.location.href = "/";
  }, [token]);

  const user = token ? JSON.parse(atob(token.split(".")[1])) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

const fetchAllPosts = async () => {
  try {
    const res = await API.get(`/posts?page=${page}&limit=2`);

    if (page === 1) {
      setPosts(res.data);
    } else {
      setPosts((prev) => [...prev, ...res.data]);
    }
  } catch (err) {
    console.error(err);
  }
};

  useEffect(() => {
    fetchAllPosts();
  }, [page]);

  const handleToggleLike = async (post) => {
    try {
      const userId = user?.id;

      const isLiked = post.likes.some(
        (id) => id.toString() === userId
      );

      if (isLiked) {
        await API.put(`/posts/${post._id}/unlike`);
      } else {
        await API.put(`/posts/${post._id}/like`);
      }

      fetchAllPosts();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

const handleCreatePost = async () => {
  try {
    if (!content.trim()) return;

    await API.post("/posts", {
      content,
      type: postType,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t !== ""),
    });

    setContent("");
    setTags("");
    setPostType("text");
    setPage(1);

    fetchAllPosts();
  } catch (err) {
    console.error(err.response?.data);
  }
};

  const handleAddComment = async (postId) => {
  if (!commentText[postId]?.trim()) return;

  try {
    await API.post(`/posts/${postId}/comment`, {
      text: commentText[postId],
    });

    setCommentText((prev) => ({
      ...prev,
      [postId]: "",
    }));

    fetchAllPosts();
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

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6 px-2">
          <h1 className="text-2xl font-bold text-blue-600">
            DevConnect
          </h1>

          <div className="flex gap-2">
            <button
              onClick={() => (window.location.href = "/profile")}
              className="bg-blue-500 text-white px-3 py-1 rounded"
            >
              Profile
            </button>

            <button
              onClick={toggleTheme}
              className="bg-gray-800 text-white px-3 py-1 rounded"
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Logout
            </button>
          </div>
        </div>



        
        {/* CREATE POST */}
<div
  className={`${
    darkMode ? "bg-gray-800" : "bg-white"
  } p-4 rounded-xl shadow mb-6`}
>

  {/* 🔥 TYPE SELECTOR */}
  <select
    value={postType}
    onChange={(e) => setPostType(e.target.value)}
    className="w-full mb-2 p-2 rounded"
  >
    <option value="text">📝 Text</option>
    <option value="code">💻 Code</option>
    <option value="help">❓ Help</option>
  </select>

  {/* 🔥 TAG INPUT */}
  <input
    placeholder="Tags (e.g. react,node)"
    value={tags}
    onChange={(e) => setTags(e.target.value)}
    className={`w-full border rounded-lg p-2 mb-2 ${
      darkMode ? "bg-gray-700 text-white border-gray-600" : ""
    }`}
  />

  <input
    className={`w-full border rounded-lg p-2 mb-3 ${
      darkMode
        ? "bg-gray-700 text-white border-gray-600"
        : ""
    }`}
    placeholder={
      postType === "code"
        ? "Paste your code..."
        : postType === "help"
        ? "Describe your problem..."
        : "What's on your mind?"
    }
    value={content}
    onChange={(e) => setContent(e.target.value)}
  />

  <button
    onClick={handleCreatePost}
    className="w-full bg-blue-600 text-white py-2 rounded-lg"
  >
    Post
  </button>
</div>

        {/* POSTS */}

        {posts.length === 0 && (
  <p className="text-center text-gray-400">
    No posts yet 🚀
  </p>
)}
        {posts.map((post) => {
          const userId = user?.id;

          const isLiked = post.likes.some(
            (id) => id.toString() === userId
          );

          return (
            <div
              key={post._id}
              className={`${
                darkMode ? "bg-gray-800" : "bg-white"
              } p-4 rounded-xl shadow mb-4`}
            >
              {/* HEADER */}
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  {post.user.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold">
                    {post.user.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatTime(post.createdAt)}
                  </p>
                </div>
              </div>

              {/* 🔥 POST TYPE DISPLAY */}

{/* HELP LABEL */}
{post.type === "help" && (
  <span className="text-red-400 text-sm font-semibold">
    ❓ Help Needed
  </span>
)}

{post.type === "code" && (
  <span className="text-green-400 text-sm font-semibold">
    💻 Code
  </span>
)}

{/* CODE BLOCK */}
{post.type === "code" ? (
  <pre className="bg-black text-green-400 p-3 rounded overflow-x-auto my-2">
    <code>{post.content}</code>
  </pre>
) : (
  <p className="my-2">{post.content}</p>
)}

{/* TAGS */}
<div className="flex gap-2 flex-wrap mt-2">
  {post.tags?.map((tag, i) => (
    <span
      key={i}
className="bg-blue-500 hover:bg-blue-600 cursor-pointer text-white px-2 py-1 rounded text-xs"    >
      #{tag}
    </span>
  ))}
</div>

              <p className="text-sm text-gray-400 mt-2">
                ❤️ {post.likes.length} likes
              </p>

              <button
                onClick={() => handleToggleLike(post)}
                className="text-blue-400 mt-2"
              >
                {isLiked ? "💔 Unlike" : "❤️ Like"}
              </button>

              {/* COMMENT */}
              <div className="mt-3">
                <input
                  className={`w-full border rounded-lg p-2 mb-2 ${
                    darkMode
                      ? "bg-gray-700 text-white border-gray-600"
                      : ""
                  }`}
                  placeholder="Write a comment..."
                  value={commentText[post._id] || ""}
                  onChange={(e) =>
                    setCommentText({
                      ...commentText,
                      [post._id]: e.target.value,
                    })
                  }
                />

                <button
  onClick={() => handleAddComment(post._id)}
  className="bg-gray-600 text-white px-3 py-1 rounded"
>
  Comment
</button>
              </div>

              {/* COMMENTS */}
              <div className="mt-2 space-y-1">
                {post.comments?.map((c, i) => (
                  <p key={i} className="text-sm text-gray-400">
                    💬 {c.text}
                  </p>
                ))}
              </div>
            </div>
          );
        })}

        {/* LOAD MORE */}
        <button
          onClick={() => setPage((prev) => prev + 1)}
          className="w-full bg-gray-800 text-white py-2 rounded-lg"
        >
          Load More
        </button>
      </div>
    </div>
  );
}

export default Feed;