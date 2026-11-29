import { configureStore } from "@reduxjs/toolkit";
import presentationReducer from "./slices/presentationSlice.js";

// Единое хранилище состояния всего приложения
export const store = configureStore({
  reducer: {
    presentation: presentationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>; // тип всего состояния (нужен для useSelector)
export type AppDispatch = typeof store.dispatch; // тип функции dispatch (нужен для useDispatch)
