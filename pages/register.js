import { useState } from "react";
import { useRouter } from "next/router";
import api from "../utils/api";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { useDispatch } from "react-redux";
import { setCredentials } from "../redux/slices/authSlice";

const Step1Schema = Yup.object().shape({
  username: Yup.string().min(3).required("Username required"),
  identifier: Yup.string().required("Email or phone required"),
});

const Step2Schema = Yup.object().shape({
  otp: Yup.string().length(6, "6 digits required").required("Required"),
  password: Yup.string()
    .min(6, "Min 6 characters")
    .required("Password required"),
});

export default function Register() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ username: "", identifier: "" });

  const [serverMsg, setServerMsg] = useState("");

  // -------------------------------
  // STEP 1 — SEND OTP
  // -------------------------------
  const sendOtp = async (values, { setSubmitting }) => {
    setServerMsg("");

    try {
      await api.post("/api/auth/send-otp", {
        identifier: values.identifier,
      });

      setForm(values);
      setStep(2);
    } catch (err) {
      setServerMsg(err.response?.data?.message || "Failed to send OTP");
    }

    setSubmitting(false);
  };

  // -------------------------------
  // STEP 2 — VERIFY OTP + REGISTER
  // -------------------------------
  const verifyOtp = async (values, { setSubmitting }) => {
    setServerMsg("");

    try {
      const res = await api.post("/api/auth/verify-otp", {
        identifier: form.identifier,
        username: form.username,
        code: values.otp,
        password: values.password, // Optional in backend, but added here
      });

      const { user, token } = res.data;

      dispatch(setCredentials({ user, token }));
      localStorage.setItem("token", token);

      router.push("/feed");
    } catch (err) {
      setServerMsg(err.response?.data?.message || "Invalid OTP");
    }

    setSubmitting(false);
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Create Account</h2>

      {serverMsg && (
        <div className="p-2 bg-red-100 text-red-700 mb-3">{serverMsg}</div>
      )}

      {/* STEP 1: USERNAME + EMAIL/PHONE */}
      {step === 1 && (
        <Formik
          initialValues={{ username: "", identifier: "" }}
          validationSchema={Step1Schema}
          onSubmit={sendOtp}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-3">
              <div>
                <label className="block mb-1">Username</label>
                <Field
                  name="username"
                  className="w-full p-2 border rounded"
                  placeholder="Choose username"
                />
              </div>

              <div>
                <label className="block mb-1">Email or Phone</label>
                <Field
                  name="identifier"
                  className="w-full p-2 border rounded"
                  placeholder="Email / Phone"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-2 rounded"
              >
                Send OTP
              </button>
            </Form>
          )}
        </Formik>
      )}

      {/* STEP 2: OTP + PASSWORD */}
      {step === 2 && (
        <Formik
          initialValues={{ otp: "", password: "" }}
          validationSchema={Step2Schema}
          onSubmit={verifyOtp}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-3">
              <div>
                <label className="block mb-1">OTP Code</label>
                <Field
                  name="otp"
                  className="w-full p-2 border rounded"
                  placeholder="Enter 6-digit OTP"
                />
              </div>

              <div>
                <label className="block mb-1">Password</label>
                <Field
                  name="password"
                  type="password"
                  className="w-full p-2 border rounded"
                  placeholder="Create password"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-green-600 text-white py-2 rounded"
              >
                Verify & Register
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full mt-3 py-2 rounded bg-gray-200"
              >
                Back
              </button>
            </Form>
          )}
        </Formik>
      )}
    </div>
  );
}
