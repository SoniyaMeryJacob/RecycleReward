import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";

import { apiSlice } from "../services/apiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,

    [apiSlice.reducerPath]: apiSlice.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

let previousAuth = store.getState().auth;

store.subscribe(() => {
  const auth = store.getState().auth;

  if (auth === previousAuth) return;

  previousAuth = auth;

  try {
    if (auth.token && auth.user) {
      sessionStorage.setItem("recycleRewardsAuth", JSON.stringify(auth));
    } else {
      sessionStorage.removeItem("recycleRewardsAuth");

      store.dispatch(apiSlice.util.resetApiState());
    }
  } catch {
    // Continue if session storage is unavailable
  }
});
