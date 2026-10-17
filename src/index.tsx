import { createRoot } from "react-dom/client";
import { App } from "./components/App.js";
import { createTestPresentation } from "./data.js";
import {
  setInitialState,
  getState,
  addEditorChangeHandler,
  getPreviewMode,
  setPreviewMode,
} from "./editor.js";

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

// Закрытие предпросмотра по клавише Escape
// аргумент event содержится вся информация о нажатии(какая клавиша и т.д)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && getPreviewMode()) {
    setPreviewMode(false);
  }
});

// При изменении размера окна пересчитываем размер слайда в предпросмотре
window.addEventListener("resize", () => {
  if (getPreviewMode()) {
    // renderApp();
  }
});
