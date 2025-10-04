import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router";

export default function Home({ handelDelete, post, setPosts, user }) {
  const location = useLocation();
  const posts = post;
  useEffect(() => {
    axios.get("http://localhost:3001/posts").then((res) => setPosts(res.data));
  }, [location]);
  const [expandedPostId, setExpandedPostId] = useState(null);

  const handleSeeMore = (id) => {
    setExpandedPostId(expandedPostId === id ? null : id);
  };

  return (
    <div className="flex flex-col gap-8 items-center mt-10 px-4 md:px-10 ">
      {posts.length > 0 ? (
        posts.map((p) => (
          <div
            key={p.id}
            className="bg-white shadow-md rounded-2xl w-full md:w-3/4 overflow-hidden flex flex-col md:flex-row transition-all duration-300 hover:shadow-lg"
          >
            <div className="md:w-1/2 bg-white flex items-center justify-center p-2">
              <img
                src={p.imageurl}
                className="w-full h-80 object-cover rounded-xl"
              />
            </div>

            <div className="md:w-1/2 flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-purple-400 rounded-full flex items-center justify-center text-white font-bold">
                    {p.profileImage ? (
                      <img
                        src={p.profileImage}
                        alt={p.author}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span>{p.author?.charAt(0).toUpperCase()}</span>
                    )}
                  </div>

                  <p className="font-semibold text-gray-700">{p.author}</p>
                </div>

                <div className="ml-3">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    {p.title}
                  </h2>
                  <p
                    className={`text-gray-600 leading-relaxed ${
                      expandedPostId === p.id ? "" : "line-clamp-3"
                    }`}
                  >
                    {p.description}
                  </p>
                  <span
                    onClick={() => handleSeeMore(p.id)}
                    className="font-bold link link-primary cursor-pointer"
                  >
                    {expandedPostId === p.id ? "See Less" : "See More"}
                  </span>
                </div>
              </div>

              {user?.id === p.userId && (
                <div className="flex gap-3 mt-5">
                  <button
                    className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition cursor-pointer"
                    onClick={() => handelDelete(p.id)}
                  >
                    Delete
                  </button>
                  <Link to={`/edit/${p.id}`} className="flex-1">
                    <button className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition cursor-pointer">
                      Edit
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="items-center">
          <h1
            className="text-white text-3xl font-bold"
            style={{ color: "var(--text)" }}
          >
            "It looks like there are no posts at the moment — be the first to
            share something amazing!"
          </h1>
          <img
            src="/noposts.jpg"
            className="w-full rounded-3xl"
            style={{
              height: "539px",
              margin: "86px 0",
              opacity: "var(--opacity)",
            }}
          />
        </div>
      )}

      <Link to="/add">
        <button
          className="fixed bottom-15 right-12 w-8 h-8 flex items-center justify-center 
    cursor-pointer
    rounded-full text-white font-bold shadow-lg transition-all duration-300 hover:scale-110 hover:rotate-6 hover:shadow-2xl"
          style={{
            background: "linear-gradient(135deg, #6366f1, #a855f7)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-7 h-7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </Link>
    </div>
  );
}
