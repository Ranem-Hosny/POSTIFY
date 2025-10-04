import { Route, Routes } from "react-router";
import "./App.css";
import Navbar from "./Components/Navbar";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import { useEffect, useState } from "react";
import "../src/Theme.css";
import Footer from "./Components/Footer";
import axios from "axios";
import AddPost from "./Pages/AddPost";

function App() {
  const [post, setPost] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    async function fetchPosts() {
      try {
        const response = await axios.get("http://localhost:3001/posts");
        console.log(response.data);
        setPost(response.data);
      } catch (err) {
        console.log(err);
      }
    }
    fetchPosts();
  }, []);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));

  const handelDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/posts/${id}`);
      setPost(post.filter((p) => p.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };
  return (
    <>
      <Navbar
        user={user}
        setUser={setUser}
        toggleTheme={toggleTheme}
        theme={theme}
      />
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                post={post}
                setPost={setPost}
                handelDelete={handelDelete}
                user={user}
              />
            }
          />

          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route
            path="/add"
            element={<AddPost post={post} setPost={setPost} />}
          />
          <Route
            path="/edit/:id"
            element={<AddPost post={post} setPost={setPost} />}
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
