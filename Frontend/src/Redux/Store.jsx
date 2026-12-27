import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlicer.jsx";

const store = configureStore({
  reducer: {
    user: userReducer,
  },
});

export default store;