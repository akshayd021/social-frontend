// pages/profile/edit.js
import { useEffect, useState } from "react";
import api from "../../utils/api";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import ImageCropper from "../../components/ImageCropper";

const Schema = Yup.object().shape({
  username: Yup.string().min(3).required(),
  firstName: Yup.string().nullable(),
  lastName: Yup.string().nullable(),
  bio: Yup.string().max(160).nullable(),
});

export default function EditProfile() {
  const user = useSelector((s) => s.auth.user);
  const router = useRouter();

  const [initial, setInitial] = useState({
    username: "",
    firstName: "",
    lastName: "",
    bio: "",
    avatar: null,
  });

  const [cropSrc, setCropSrc] = useState(null); // for cropping preview
  const [croppedBlob, setCroppedBlob] = useState(null); // final cropped image
  const [preview, setPreview] = useState(null); // preview in form

  useEffect(() => {
    if (user)
      setInitial({
        username: user.username || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        bio: user.bio || "",
        avatar: null,
      });
  }, [user]);

  const handleSelect = (file, setFieldValue) => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCropSrc(url); // open cropper
    setFieldValue("avatar", file); // set raw file if cropping cancelled
  };

  return (
    <div className="pt-20">
      <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

        {cropSrc && (
          <ImageCropper
            src={cropSrc}
            onClose={() => setCropSrc(null)}
            onCropped={(blob) => {
              setCroppedBlob(blob);
              setPreview(URL.createObjectURL(blob));
              setCropSrc(null);
            }}
          />
        )}

        <Formik
          enableReinitialize
          initialValues={initial}
          validationSchema={Schema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus(null);
            try {
              const form = new FormData();
              form.append("username", values.username);
              form.append("firstName", values.firstName || "");
              form.append("lastName", values.lastName || "");
              form.append("bio", values.bio || "");

              if (croppedBlob) {
                form.append("avatar", croppedBlob, "avatar.jpg");
              }

              const res = await api.post("/api/users/me", form, {
                headers: { "Content-Type": "multipart/form-data" },
              });

              setStatus("Saved");

              setTimeout(() => router.push("/profile/" + values.username), 600);
            } catch (e) {
              setStatus(e.response?.data?.message || e.message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ setFieldValue, isSubmitting, status }) => (
            <Form className="space-y-3">
              {status && <div className="p-2 bg-green-100">{status}</div>}

              {/* AVATAR PREVIEW */}
              {preview && (
                <img
                  src={preview}
                  className="w-24 h-24 rounded-full object-cover mb-3"
                />
              )}

              <div>
                <label className="block text-sm">Avatar</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    handleSelect(e.target.files[0], setFieldValue);
                  }}
                />
              </div>

              <div>
                <label className="block text-sm">Username</label>
                <Field name="username" className="w-full p-2 border rounded" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm">First name</label>
                  <Field
                    name="firstName"
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm">Last name</label>
                  <Field
                    name="lastName"
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm">Bio</label>
                <Field
                  as="textarea"
                  name="bio"
                  className="w-full p-2 border rounded h-24"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-brand text-white rounded"
                >
                  Save
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
