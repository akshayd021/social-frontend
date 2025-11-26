import React, { useState } from "react";
import { useRouter } from "next/router";
import { useDispatch } from "react-redux";
import { setCredentials, setError } from "../redux/slices/authSlice";
import api from "../utils/api";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

const PasswordSchema = Yup.object().shape({
  identifier: Yup.string().required("Required"),
  password: Yup.string().required("Required"),
});

const OtpSendSchema = Yup.object().shape({
  identifier: Yup.string().required("Required"),
});

const OtpVerifySchema = Yup.object().shape({
  otp: Yup.string().length(6).required("Required"),
});

const Login = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [step, setStep] = useState("password"); // "password" | "otp-send" | "otp-verify"
  const [contact, setContact] = useState("");
  const [serverMsg, setServerMsg] = useState("");

  // ----------------------------------------------------------
  // PASSWORD LOGIN
  // ----------------------------------------------------------
  const handlePasswordLogin = async (values, { setSubmitting }) => {
    setServerMsg("");

    try {
      const res = await api.post("api/auth/login", values);
      const { user, token } = res.data;

      dispatch(setCredentials({ user, token }));
      localStorage.setItem("token", token);

      router.push("/feed");
    } catch (err) {
      setServerMsg(err.response?.data?.message || "Login failed");
    }

    setSubmitting(false);
  };

  // ----------------------------------------------------------
  // SEND OTP
  // ----------------------------------------------------------
  const handleSendOtp = async (values, { setSubmitting }) => {
    setServerMsg("");

    try {
      await api.post("api/auth/login/send-otp", {
        identifier: values.identifier,
      });

      setContact(values.identifier);
      setStep("otp-verify");
    } catch (err) {
      setServerMsg(err.response?.data?.message || "OTP send failed");
    }

    setSubmitting(false);
  };

  // ----------------------------------------------------------
  // VERIFY OTP
  // ----------------------------------------------------------
  const handleVerifyOtp = async (values, { setSubmitting }) => {
    setServerMsg("");

    try {
      const res = await api.post("api/auth/login/verify-otp", {
        identifier: contact,
        code: values.otp,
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
    <div className="min-h-screen flex items-center justify-center bg-surface text-white">
      <div className="w-full max-w-md p-8 bg-gray-800 rounded shadow">
        <h2 className="text-2xl font-semibold mb-6">Login</h2>

        {serverMsg && <div className="p-2 bg-red-500 mb-4">{serverMsg}</div>}

        {step === "password" && (
          <>
            <Formik
              initialValues={{ identifier: "", password: "" }}
              validationSchema={PasswordSchema}
              onSubmit={handlePasswordLogin}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="mb-4">
                    <label>Email or Username</label>
                    <Field
                      name="identifier"
                      placeholder="Email / Username / Phone"
                      className="w-full p-2 border rounded bg-gray-700 text-white"
                    />
                  </div>

                  <div className="mb-4">
                    <label>Password</label>
                    <Field
                      name="password"
                      type="password"
                      placeholder="Password"
                      className="w-full p-2 border rounded bg-gray-700 text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2 px-4 rounded bg-primary text-black"
                  >
                    Login
                  </button>
                </Form>
              )}
            </Formik>

            <button
              onClick={() => setStep("otp-send")}
              className="w-full mt-4 py-2 rounded bg-gray-600"
            >
              Login with OTP
            </button>
          </>
        )}

        {/* OTP SEND PAGE */}
        {step === "otp-send" && (
          <Formik
            initialValues={{ identifier: "" }}
            validationSchema={OtpSendSchema}
            onSubmit={handleSendOtp}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="mb-4">
                  <label>Email or Phone</label>
                  <Field
                    name="identifier"
                    placeholder="Enter email or phone"
                    className="w-full p-2 border rounded bg-gray-700 text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2 bg-primary text-black rounded"
                >
                  Send OTP
                </button>

                <button
                  type="button"
                  onClick={() => setStep("password")}
                  className="w-full mt-4 py-2 rounded bg-gray-600"
                >
                  Back
                </button>
              </Form>
            )}
          </Formik>
        )}

        {/* OTP VERIFY */}
        {step === "otp-verify" && (
          <Formik
            initialValues={{ otp: "" }}
            validationSchema={OtpVerifySchema}
            onSubmit={handleVerifyOtp}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="mb-4">
                  <label>Enter OTP</label>
                  <Field
                    name="otp"
                    placeholder="6-digit OTP"
                    className="w-full p-2 border rounded bg-gray-700 text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2 bg-green-500 text-black rounded"
                >
                  Verify OTP
                </button>

                <button
                  type="button"
                  onClick={() => setStep("otp-send")}
                  className="w-full mt-4 py-2 rounded bg-gray-600"
                >
                  Back
                </button>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </div>
  );
};

export default Login;
