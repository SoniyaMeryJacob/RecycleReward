import { createSlice } from "@reduxjs/toolkit";

const getStoredAuth = () => {
  try {
    return JSON.parse(sessionStorage.getItem("recycleRewardsAuth"));
  } catch {
    return null;
  }
};

const storedAuth = getStoredAuth();

const initialState = {
  user: storedAuth?.user || null,
  token: storedAuth?.token || null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
    },

    updatePointsBalance: (state, action) => {
      if (state.user) {
        state.user.pointsBalance = action.payload;
      }
    },
  },
});

export const { setCredentials, logout, updatePointsBalance } =
  authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;

export const selectCurrentToken = (state) => state.auth.token;

export default authSlice.reducer;
