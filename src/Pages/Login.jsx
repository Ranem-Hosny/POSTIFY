import axios from "axios";
import { Formik } from "formik";
import React, { useState } from "react";
import { useNavigate } from "react-router";
import { ToastContainer, toast } from "react-toastify";
import loginImg from "../assets/reg.jpg";

export default function Login(props) {
  const [preview, setPreview] = useState("https://placehold.co/100x100");
  const [mode, setMode] = useState("Login");
  const navigate = useNavigate();
  const uploadImageToImgBB = async (file) => {
    const apiKey = "2d3f6cc579622bf79a1332aa24ea5c64";
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await axios.post(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        formData
      );
      console.log(res.data);
      return res.data.data.url;
    } catch (err) {
      console.error("Image upload failed:", err.response?.data || err);
      return null;
    }
  };

  const handleImageChange = (e, setFieldValue) => {
    const file = e.target.files[0];
    if (file) {
      setFieldValue("profileImageFile", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      style={{ backgroundColor: "var(--card)" }}
      className="app-login flex items-center justify-center min-h-[88vh]"
    >
      <div
        className="login card shadow-lg lg:h-[75vh] lg:w-[65%] mx-auto flex flex-col md:flex-row items-center justify-center rounded"
        style={{ backgroundColor: "var(--loginCard)" }}
      >
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        <Formik
          initialValues={{
            email: "",
            password: "",
            name: "",
            confirmPassword: "",
            profileImageFile: null,
          }}
          validate={(values) => {
            const errors = {};
            if (!values.email) errors.email = "Email Required";
            else if (
              !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
            )
              errors.email = "Invalid email address";
            if (!values.password) errors.password = "Password Required";
            if (mode === "Register") {
              if (!values.name) errors.name = "Name Required";
              if (!values.confirmPassword)
                errors.confirmPassword = "Confirm Password Required";
              else if (values.confirmPassword !== values.password)
                errors.confirmPassword = "Password don't match";
            }
            return errors;
          }}
          onSubmit={async (values, { setErrors }) => {
            if (mode === "Login") {
              try {
                const fetchuser = await axios.post(
                  "http://localhost:3001/login",
                  values
                );
                const { token, user } = fetchuser.data;
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                props.setUser(user);

                navigate("/");
              } catch (err) {
                console.log(err);
                toast.error("User Not Exist");
              }
            } else {
              try {
                let imageUrl = null;
                if (values.profileImageFile) {
                  imageUrl = await uploadImageToImgBB(values.profileImageFile);
                }
                const payload = {
                  name: values.name,
                  email: values.email,
                  password: values.password,
                  profileImage: imageUrl || null,
                };

                const regestuser = await axios.post(
                  "http://localhost:3001/register",
                  payload
                );
                const { token, user } = regestuser.data;

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                props.setUser(user);

                toast.success("Register success!");
                setTimeout(() => setMode("Login"), 500);
              } catch (err) {
                console.log(err);
              }
            }
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            isSubmitting,
          }) => (
            <div className="flex flex-col md:flex-row items-center justify-around w-full p-4 md:p-6">
              <img
                src={loginImg}
                alt="Login illustration"
                className="lg:h-[50vh] w-full max-w-[200px] md:max-w-[300px] lg:max-w-[500px] h-auto rounded-full mb-6 md:mb-0 md:mr-6 transition-all duration-300"
              />
              <form
                className={`${
                  mode === "Login" ? "h-[45vh]" : "h-[70vh]"
                } w-full max-w-md flex flex-col items-center justify-around p-6 card shadow-md bg-white`}
                onSubmit={handleSubmit}
              >
                <h1
                  className="font-bold text-xl text-center"
                  style={{
                    color: "var(--loginText)",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    textShadow: "var(--textShadow)",
                  }}
                >
                  {mode === "Login"
                    ? "Welcome to Postify! Please Login"
                    : "Welcome to Postify! Please Register"}
                </h1>

                {mode === "Register" && (
                  <>
                    <div className="relative w-28 h-28 mx-auto mb-4">
                      <img
                        src={preview}
                        alt="Profile"
                        className="w-full h-full object-cover rounded-full border-4 border-purple-400"
                      />
                      <label className="absolute inset-0 flex items-center justify-center bg-black/25 rounded-full opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                        <span className="text-white text-xl">✎</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageChange(e, setFieldValue)}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      name="name"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.name}
                      placeholder="Name"
                      className="input w-full p-2 border rounded"
                    />
                    <div className="w-full text-red-600 text-sm">
                      {errors.name && touched.name && errors.name}
                    </div>
                  </>
                )}

                <input
                  type="email"
                  name="email"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.email}
                  placeholder="Email"
                  className="input w-full p-2 border rounded"
                />
                <div className="w-full text-red-600 text-sm">
                  {errors.email && touched.email && errors.email}
                </div>

                <input
                  type="password"
                  name="password"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.password}
                  placeholder="Password"
                  className="input w-full p-2 border rounded"
                />
                <div className="w-full text-red-600 text-sm">
                  {errors.password && touched.password && errors.password}
                </div>

                {mode === "Register" && (
                  <>
                    <input
                      type="password"
                      name="confirmPassword"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.confirmPassword}
                      className="input w-full p-2 border rounded"
                      placeholder="Confirm Password"
                    />
                    <div className="w-full text-red-600 text-sm">
                      {errors.confirmPassword &&
                        touched.confirmPassword &&
                        errors.confirmPassword}
                    </div>
                  </>
                )}

                <button
                  className="btn btn-ghost w-full p-2 text-xl rounded text-white"
                  style={{ backgroundColor: "var(--loginText)" }}
                  type="submit"
                  disabled={isSubmitting}
                >
                  {mode === "Login" ? "Login" : "Register"}
                </button>

                <button
                  type="button"
                  className="text-blue-600 underline cursor-pointer"
                  style={{ color: "var(--loginText)" }}
                  onClick={() =>
                    setMode(mode === "Login" ? "Register" : "Login")
                  }
                >
                  {mode === "Login"
                    ? "Don't have an account? Register now"
                    : "Already have an account? Login"}
                </button>
              </form>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}
