import type { Presentation } from "./types/presentation.js";

let currentPresentation: Presentation | null = null;

/**
 * Устанавливает начальное состояние презентации.
 * Вызывается один раз при загрузке приложения.
 */
function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
}

/**
 * Возвращает актуальное состояние презентации.
 * Вызывается из index.tsx для рендеринга.
 */
function getState(): Presentation | null {
  return currentPresentation;
}

// функция, которую нужно вызвать после каждого изменения
let editorChangeHandler: (() => void) | null = null;

/**
 * Добавляет обработчик изменения модели редактора.
 * Вызывается при каждом изменении состояния - функция-колбэк - позволяющая  подписаться на изменения редактора
 * handler -- это функция перерисовки интерфейса
 */
function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

// id слайда, который выбрал пользователь
// Это состояние интерфейса
let selectedSlideId: string | null = null;

/**
 * Запоминает выбранный слайд и перерисовывает приложение(сообщает интерфейсу, что пора обновиться)
 */
function setSelectedSlideId(slideId: string): void {
  selectedSlideId = slideId;
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

/**
 * Возвращает id выбранного слайда
 * Если выбранного слайда нет (не выбирали или он удалён), возвращает первый
 * Если слайдов нет совсем, возвращает null
 */
function getSelectedSlideId(): string | null {
  if (!currentPresentation || currentPresentation.slides.length === 0) {
    return null;
  }
  const exists = currentPresentation.slides.some(
    (slide) => slide.id === selectedSlideId,
  );
  return exists ? selectedSlideId : currentPresentation.slides[0].id;
}

// Включён ли сейчас режим предпросмотра - состояние интерфейса
let isPreviewMode = false;

/**
 * Включает или выключает режим предпросмотра и перерисовывает приложение
 */
function setPreviewMode(mode: boolean): void {
  isPreviewMode = mode;
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

/**
 * Возвращает true, если режим предпросмотра включён.
 */
function getPreviewMode(): boolean {
  return isPreviewMode;
}

/**
 * Функция-модификатор -- функция, которая принимает модель и параметры и возвращает новую модель презентации.
 * Тип используется только для подсказок. В runtime типизация теряется,
 * поэтому нужно быть внимательными при передаче параметров.
 */
type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

let modifierParams: any = null; // параметры могут быть любого типа, но если их не передать будет null

/**
 * Изменяет модель приложения.
 * Первый параметр -- функция-модификатор, изменяющая модель приложения.
 * Второй параметр -- параметры, необходимые для функции-модификатора.
 */
function dispatch(modifier: Modifier, params: any = null): void {
  if (!currentPresentation) {
    console.error("State is not initialized! Call setInitialState first.");
    return;
  }

  modifierParams = params;
  currentPresentation = modifier(currentPresentation, params); // текущая презентация прогоняется через переданную функцию, результат записывается обратно: currentPresentation = addSlide(currentPresentation, "Новый слайд");

  // Вызываем обработчик изменения, если он установлен
  if (editorChangeHandler) {
    editorChangeHandler(); // функция перерисовки приложения
  }
}

export {
  setInitialState,
  getState,
  dispatch,
  addEditorChangeHandler,
  setSelectedSlideId,
  getSelectedSlideId,
  setPreviewMode,
  getPreviewMode,
};
