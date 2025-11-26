// store/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api";

// Load user after refresh
export const fetchUser = createAsyncThunk("auth/fetchUser", async () => {
  const res = await api.get("/api/users/me");
  return res.data.user;
});

const initialState = {
  token: null,
  user: null,
  loading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem("token", state.token);
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem("token");
    },
    loadTokenFromStorage: (state) => {
      const t = localStorage.getItem("token");
      if (t) state.token = t;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchUser.rejected, (state) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        localStorage.removeItem("token");
      });
  },
});

export const { setCredentials, logout, loadTokenFromStorage } = authSlice.actions;
export default authSlice.reducer;
