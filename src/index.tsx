import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./store/index.js";
import { setPresentation } from "./store/slices/presentationSlice.js";
import { createTestPresentation } from "./data.js";
import { App } from "./components/App.js";

const initialData = createTestPresentation();
store.dispatch(setPresentation(initialData));

const root = createRoot(document.getElementById("root")!);

root.render(
  <Provider store={store}>
    <App />
  </Provider>,
);
