import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
// import { GoogleOAuthProvider } from "@react-oauth/google";

createRoot(document.getElementById("root")).render(
  // <GoogleOAuthProvider clientId="641116624541-jiaivkdbe6fbvkob8sg7astaufibkh75.apps.googleusercontent.com">
    <BrowserRouter>
      <App />
    </BrowserRouter>
  // </GoogleOAuthProvider>
);
