import { useRouter } from "next/router";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import api from "../utils/api";
import { useState } from "react";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const Schema = Yup.object().shape({
  text: Yup.string().max(2000, "Max 2000 characters"),
});

export default function CreatePost() {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [previewFiles, setPreviewFiles] = useState([]);

  // Validate selected files (images + videos)
  const validateFiles = (files, setFieldValue) => {
    const newValid = [];
    const newPreview = [];

    for (let file of files) {
      if (file.size > MAX_FILE_SIZE) {
        alert(`${file.name} is more than 10MB!`);
        continue;
      }

      newValid.push(file);

      newPreview.push({
        file,
        url: URL.createObjectURL(file),
        type: file.type.startsWith("video") ? "video" : "image",
      });
    }

    // APPEND TO EXISTING FILES
    const finalPreview = [...previewFiles, ...newPreview];
    const finalFiles = [...previewFiles.map((p) => p.file), ...newValid];

    setPreviewFiles(finalPreview);
    setFieldValue("files", finalFiles);
  };

  return (
    <div className="pt-20">
      <div className="max-w-2xl mx-auto p-6  bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-4">Create Post</h2>

        <Formik
          initialValues={{ text: "", files: [] }}
          validationSchema={Schema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus(null);

            try {
              const form = new FormData();
              form.append("text", values.text);

              values.files.forEach((file) => {
                form.append("media", file);
              });

              await api.post("/api/posts", form, {
                headers: { "Content-Type": "multipart/form-data" },
              });

              router.push("/feed");
            } catch (e) {
              setStatus(e.response?.data?.message || e.message);
            }

            setSubmitting(false);
          }}
        >
          {({ setFieldValue, isSubmitting, status }) => (
            <Form className="space-y-4">
              {status && <div className="p-2 bg-red-100">{status}</div>}

              <Field
                as="textarea"
                name="text"
                className="w-full p-3 border rounded h-28"
                placeholder="Write a caption..."
              />

              {/* DRAG AND DROP */}
              <div
                className={`border-2 border-dashed rounded p-6 text-center transition ${
                  dragActive ? "border-brand bg-brand/5" : "border-gray-300"
                }`}
                onDragEnter={() => setDragActive(true)}
                onDragLeave={() => setDragActive(false)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const files = [...e.dataTransfer.files];
                  validateFiles(files, setFieldValue);
                }}
              >
                <p className="text-gray-600 mb-2">
                  Drag & Drop or click to upload
                </p>

                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  className="hidden"
                  id="fileInput"
                  onChange={(e) =>
                    validateFiles([...e.target.files], setFieldValue)
                  }
                />

                <label
                  htmlFor="fileInput"
                  className="px-4 py-2 bg-brand text-white rounded cursor-pointer inline-block"
                >
                  Select Files
                </label>

                <p className="text-xs text-gray-500 mt-2">
                  Max 10MB per file — Upload images & videos together
                </p>
              </div>

              {/* PREVIEW AREA */}
              {previewFiles.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {previewFiles.map((p, idx) => (
                    <div key={idx} className="relative group">
                      {p.type === "image" ? (
                        <img
                          src={p.url}
                          className="w-full h-28 object-cover rounded"
                        />
                      ) : (
                        <video
                          src={p.url}
                          className="w-full h-28 object-cover rounded"
                          controls
                        />
                      )}

                      {/* Remove Single File */}
                      <button
                        type="button"
                        className="absolute top-1 right-1 bg-black/60 text-white text-xs px-2 rounded opacity-0 group-hover:opacity-100 transition"
                        onClick={() => {
                          const updated = previewFiles.filter(
                            (_, index) => index !== idx
                          );
                          setPreviewFiles(updated);
                          setFieldValue(
                            "files",
                            updated.map((file) => file.file)
                          );
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-brand text-white rounded w-full"
              >
                Post
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
