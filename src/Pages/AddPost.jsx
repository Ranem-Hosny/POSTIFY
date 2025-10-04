import axios from "axios";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast, ToastContainer } from "react-toastify";

export default function AddPost({ post, setPost }) {
  const [mode, setmode] = useState("Add Post");
  const [initialValues, setInitialValues] = useState({
    title: "",
    description: "",
    imageurl: "",
  });
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPost() {
      if (id) {
        setmode("Edit Post");
        try {
          const res = await axios.get(`http://localhost:3001/posts/${id}`);
          setInitialValues({
            title: res.data.title,
            description: res.data.description,
            imageurl: res.data.imageurl,
          });
        } catch (err) {
          console.log(err);
        }
      } else {
        setmode("Add Post");
      }
    }
    fetchPost();
  }, [id]);

  return (
    <div className="relative min-h-[88vh] flex flex-col items-center justify-start pt-24 bg-gradient-to-br from-pink-100 to-blue-100 overflow-hidden">
      <ToastContainer position="top-center" autoClose={2000} theme="light" />

      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/6056449.jpg')",
        }}
      ></div>

      <div className="relative z-20 flex flex-col lg:flex-row items-center justify-center w-full px-4 sm:px-8 md:px-12 lg:px-20 gap-10">
        <div className="text-center lg:text-left max-w-2xl">
          <h2 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-snug drop-shadow-lg">
            Share Your Story With the World 🌟
          </h2>
          <p className="text-white text-sm sm:text-base md:text-lg leading-relaxed">
            Express your thoughts, stories, and ideas — let the world see what
            inspires you. A single post from you might brighten someone’s day or
            spark a new idea. Whether it’s a moment you captured, a thought you
            had, or a dream you’re chasing — every story matters. Start sharing
            your voice today, and let your creativity shine through!
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-md shadow-2xl rounded-2xl w-full max-w-md sm:max-w-lg p-6 sm:p-10 border border-gray-200">
          <h1
            className="text-3xl sm:text-4xl font-bold text-center mb-2"
            style={{ color: "var(--card)" }}
          >
            {mode}
          </h1>
          <p className="text-gray-600 text-center mb-6 text-sm sm:text-base">
            {mode === "Add Post"
              ? "Share your thoughts with the world 🌍"
              : "Edit your post details below ✏️"}
          </p>

          <Formik
            enableReinitialize
            initialValues={initialValues}
            validate={(values) => {
              const errors = {};
              if (!values.title) errors.title = "Title is required";
              if (!values.description)
                errors.description = "Description is required";
              if (!values.imageurl) errors.imageurl = "Image URL is required";
              return errors;
            }}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                const token = localStorage.getItem("token");
                const user = JSON.parse(localStorage.getItem("user"));
                if (!token || !user) {
                  toast.error("Please login first!");
                  return;
                }
                const config = {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                };
                if (id) {
                  const res = await axios.put(
                    `http://localhost:3001/posts/${id}`,
                    values,
                    config
                  );

                  const user = JSON.parse(localStorage.getItem("user"));
                  const updatedPost = {
                    ...values,
                    id: parseInt(id),
                    userId: user.id,
                    author: user.name,
                    profileImage: user.profileImage || null,
                  };

                  setPost((prev) =>
                    prev.map((p) => (p.id === parseInt(id) ? updatedPost : p))
                  );

                  toast.success("Edit success!");
                  setTimeout(() => navigate("/"), 1000);
                } else {
                  const newPost = {
                    ...values,
                    userId: user.id,
                    author: user.name,
                    profileImage: user.profileImage || null,
                  };
                  const res = await axios.post(
                    "http://localhost:3001/posts",
                    newPost,
                    config
                  );

                  setPost((prev) => [...prev, res.data]);

                  toast.success("Add success!");
                  resetForm();
                  setTimeout(() => navigate("/"), 1000);
                }
                setTimeout(() => navigate("/"), 1000);
              } catch (err) {
                console.log(err);
                toast.error("Unauthorized! Please login again.");
              }
              setSubmitting(false);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              isSubmitting,
            }) => (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    type="text"
                    name="title"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.title}
                    placeholder="Post Title"
                    className="input input-bordered w-full"
                  />
                  {errors.title && touched.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <textarea
                    name="description"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.description}
                    placeholder="Post Description"
                    className="textarea textarea-bordered w-full h-28 resize-none"
                  ></textarea>
                  {errors.description && touched.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    type="file"
                    name="imageurl"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const formData = new FormData();
                        formData.append("image", file);

                        try {
                          const res = await axios.post(
                            `https://api.imgbb.com/1/upload?key=2d3f6cc579622bf79a1332aa24ea5c64`,
                            formData
                          );
                          const imageUrl = res.data.data.display_url;
                          handleChange({
                            target: { name: "imageurl", value: imageUrl },
                          });
                          toast.success("Image uploaded successfully!");
                        } catch (error) {
                          console.error("Image upload failed:", error);
                          toast.error("Image upload failed!");
                        }
                      }
                    }}
                    className="file-input file-input-primary input-bordered w-full"
                  />

                  {errors.imageurl && touched.imageurl && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.imageurl}
                    </p>
                  )}
                </div>

                {values.imageurl && (
                  <div className="mt-3">
                    <img
                      src={values.imageurl}
                      alt="preview"
                      className="w-full h-40  rounded-lg shadow-md border"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn w-full mt-4 text-white"
                  style={{
                    background: "var(--card)",
                    borderRadius: "0.75rem",
                  }}
                >
                  {mode === "Add Post" ? "Add Post" : "Save Changes"}
                </button>
              </form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}
