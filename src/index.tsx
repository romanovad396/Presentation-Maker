import { createRoot } from "react-dom/client";
import { App } from "./components/App.js";
import { createTestPresentation } from "./data.js";
import { setInitialState, getState, addEditorChangeHandler } from "./editor.js";

// Устанавливаем начальное состояние
const initialData = createTestPresentation();
setInitialState(initialData);

// Корневой компонент приложения
const root = createRoot(document.getElementById("root")!);

function renderApp(): void {
  root.render(<App presentation={getState()!} />);
}

// Первичная отрисовка
renderApp();

// Подписываемся на изменения модели -- при каждом изменении перерисовываем приложение
addEditorChangeHandler(() => {
  renderApp();
});
