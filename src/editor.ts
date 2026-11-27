import type { Presentation } from "./types/presentation.js";

let currentPresentation: Presentation | null = null;
let past: Presentation[] = []; // состояния до текущего (для Undo)
let future: Presentation[] = []; // отменённые состояния (для Redo)

// функция, которую нужно вызвать после каждого изменения
let editorChangeHandler: (() => void) | null = null;

let selectedSlideId: string | null = null;

// Включён ли сейчас режим предпросмотра - состояние интерфейса
let isPreviewMode = false;

function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
  past = [];
  future = [];
}

//  Возвращает актуальное состояние презентации.
function getState(): Presentation | null {
  return currentPresentation;
}

/**
 * Добавляет обработчик изменения модели редактора.
 * Вызывается при каждом изменении состояния - функция-колбэк - позволяющая  подписаться на изменения редактора
 * handler -- это функция перерисовки интерфейса
 */
function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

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

//  Включает или выключает режим предпросмотра и перерисовывает приложение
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

  // Сохраняем текущее состояние в past перед изменением
  past = [...past, currentPresentation];

  // При новом действии очищаем future - отменённые шаги повторить уже нельзя
  future = [];

  modifierParams = params;
  currentPresentation = modifier(currentPresentation, params); // текущая презентация прогоняется через переданную функцию, результат записывается обратно: currentPresentation = addSlide(currentPresentation, "Новый слайд");

  // Вызываем обработчик изменения, если он установлен
  if (editorChangeHandler) {
    editorChangeHandler(); // функция перерисовки приложения
  }
}

/**
 * Отменяет последнее действие: текущее состояние уходит в future, возвращается предыдущее из past
 */
function undo(): void {
  if (past.length === 0 || !currentPresentation) {
    return;
  }
  future = [currentPresentation, ...future]; // текущее состояние + все остальное что уже было там
  currentPresentation = past[past.length - 1]; // делаем настоящим моментом - самый последний элемент массива
  past = past.slice(0, -1); // копия массива без последнего элемента
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

/**
 * Повторяет отменённое действие: текущее состояние уходит в past, берётся следующее из future
 */
function redo(): void {
  if (future.length === 0 || !currentPresentation) {
    return;
  }
  past = [...past, currentPresentation];
  currentPresentation = future[0];
  future = future.slice(1);
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

// Есть ли что отменять
function getCanUndo(): boolean {
  return past.length > 0;
}

// Есть ли что повторять
function getCanRedo(): boolean {
  return future.length > 0;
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
  undo,
  redo,
  getCanUndo,
  getCanRedo,
};
