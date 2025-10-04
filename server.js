import jsonServer from "json-server";
import bodyParser from "body-parser";
import cors from "cors";

const server = jsonServer.create();
const router = jsonServer.router("db.json");
const middlewares = jsonServer.defaults();

server.use(cors({ origin: "http://localhost:5173" }));
// server.use(bodyParser.json());
server.use(bodyParser.json({ limit: "10mb" }));
server.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

const authMiddleware = (req, res, next) => {
  if (req.url.startsWith("/login") || req.url.startsWith("/register")) {
    return next();
  }

  if (req.method === "GET" && req.url.startsWith("/posts")) {
    return next();
  }

  const token = req.headers.authorization;
  if (!token?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  next();
};

server.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required" });

  const users = router.db.get("users").value();
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const token = `token_${user.id}_${Date.now()}`;
res.json({
  message: "Login successful",
  token,
  user: {
    id: user.id,
    email: user.email,
    name: user.name,
    profileImage: user.profileImage || null,
  },
});

});

server.post("/register", (req, res) => {
  const { email, password, name, profileImage } = req.body || {};
  if (!email || !password || !name)
    return res
      .status(400)
      .json({ error: "Email, password, and name are required" });

  const users = router.db.get("users").value();
  if (users.some((u) => u.email === email))
    return res.status(400).json({ error: "User already exists" });

  const newUser = {
    id: Date.now(),
    email,
    password,
    name,
    profileImage: profileImage || null,
  };

  router.db.get("users").push(newUser).write();

  const token = `token_${newUser.id}_${Date.now()}`;

  res.status(201).json({
    message: "User registered successfully",
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      profileImage: newUser.profileImage,
    },
  });
});

server.post("/posts", (req, res) => {
  try {
    console.log("Received POST /posts payload:", req.body);
    const posts = router.db.get("posts").value();
    const newPost = { ...req.body, id: Date.now() };
    router.db.get("posts").push(newPost).write();
    res.status(201).json(newPost);
  } catch (err) {
    console.error("Error in POST /posts:", err);
    res.status(500).json({ error: "Failed to create post" });
  }
});

server.put("/posts/:id", (req, res) => {
  try {
    const { id } = req.params;
    const postId = Number(id);
    const updatedData = req.body;

    const posts = router.db.get("posts").value();
    const index = posts.findIndex((p) => p.id === postId);

    if (index === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    const updatedPost = { ...posts[index], ...updatedData };
    router.db.get("posts").find({ id: postId }).assign(updatedPost).write();

    res
      .status(200)
      .json({ message: "Post updated successfully", post: updatedPost });
  } catch (err) {
    console.error("Error in PUT /posts/:id:", err);
    res.status(500).json({ error: "Failed to update post" });
  }
});

server.delete("/posts/:id", (req, res) => {
  try {
    const { id } = req.params;
    const postId = Number(id);

    const posts = router.db.get("posts").value();
    const index = posts.findIndex((p) => p.id === postId);

    if (index === -1) {
      return res.status(404).json({ error: "Post not found" });
    }

    router.db.get("posts").remove({ id: postId }).write();

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Error in DELETE /posts/:id:", err);
    res.status(500).json({ error: "Failed to delete post" });
  }
});

server.use(authMiddleware);
server.use(middlewares);
server.use(router);

server.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
