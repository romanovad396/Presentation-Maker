import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit"; // специальный тип действия - данные, которые нужно изменить
import type { Presentation } from "../../types/presentation.js";
import { updatePresentationName as updateNameFn } from "../../functions/presentation.js";
import {
  addSlide as addSlideFn,
  removeSlides as removeSlidesFn,
  moveSlide as moveSlideFn,
  duplicateSlide as duplicateSlideFn,
} from "../../functions/slide.js";
import {
  changeSlideBackgroundColor,
  changeSlideBackgroundImage,
  changeSlideBackgroundGradient,
  resetSlideBackground,
  addTextToSlide,
  addImageToSlide,
  removeObjectsFromPresentation,
  moveObjectsInPresentation,
  resizeObjectInPresentation,
  updateTextStyleInPresentation,
} from "../../functions/modifiers.js";
import type {
  BackgroundColorParams,
  BackgroundImageParams,
  BackgroundGradientParams,
  ResetBackgroundParams,
  AddTextParams,
  AddImageParams,
  RemoveObjectsParams,
  MoveObjectsParams,
  ResizeObjectParams,
  UpdateTextStyleParams,
} from "../../functions/modifiers.js";

export interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  isPreviewMode: boolean;
  past: Presentation[]; // история для Undo
  future: Presentation[]; // отменённые для Redo
}

const initialState: PresentationState = {
  presentation: null,
  activeSlideId: null,
  isPreviewMode: false,
  past: [],
  future: [],
};

// Применяет функцию к презентации в состоянии
// Все изменения презентации идут через неё
function applyChange(
  state: PresentationState,
  change: (presentation: Presentation) => Presentation,
): void {
  const current = state.presentation;
  if (!current) {
    return;
  }
  const next = change(current);
  if (next === current) {
    return;
  }
  state.past.push(current); // старое состояние уходит в массив истории
  state.future = []; //после нового действия повторить уже нельзя
  state.presentation = next;
}

function fixActiveSlide(state: PresentationState): void {
  const slides = state.presentation?.slides ?? [];
  const exists = slides.some((slide) => slide.id === state.activeSlideId); // .some() перебирает слайды и возвращает true, если нашел совпадение
  if (!exists) {
    state.activeSlideId = slides[0]?.id ?? null;
  }
}

const presentationSlice = createSlice({
  name: "presentation",
  initialState,
  reducers: {
    // Загружает презентацию в store при запуске приложения
    setPresentation: (state, action: PayloadAction<Presentation>) => {
      // action.payload - это данные, которые пришли извне (сама презентация)
      state.presentation = action.payload;
      state.activeSlideId = action.payload.slides[0]?.id ?? null;
      state.past = [];
      state.future = [];
    },
    setActiveSlide: (state, action: PayloadAction<string>) => {
      state.activeSlideId = action.payload;
    },
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
    },

    // текущее состояние уходит в future, возвращается последнее из past
    undo: (state) => {
      if (state.past.length === 0 || !state.presentation) {
        return;
      }
      const previous = state.past[state.past.length - 1];
      state.future.unshift(state.presentation); // кладёт текущее состояние в начало future
      state.past.pop();
      state.presentation = previous;
      fixActiveSlide(state);
    },
    // текущее состояние уходит в past, берётся первое из future
    redo: (state) => {
      if (state.future.length === 0 || !state.presentation) {
        return;
      }
      const next = state.future[0];
      state.past.push(state.presentation);
      state.future.shift(); // удаляет первый элемент из future
      state.presentation = next;
      fixActiveSlide(state);
    },

    updatePresentationName: (state, action: PayloadAction<string>) => {
      applyChange(state, (presentation) =>
        updateNameFn(presentation, action.payload),
      );
    },
    addSlide: (state, action: PayloadAction<{ slideName?: string }>) => {
      applyChange(state, (presentation) =>
        addSlideFn(presentation, action.payload.slideName),
      );
      // Новый слайд добавляется в конец и сразу становится активным
      const slides = state.presentation?.slides ?? [];
      state.activeSlideId = slides[slides.length - 1]?.id ?? null;
    },
    removeSlides: (state, action: PayloadAction<{ slideIds: string[] }>) => {
      applyChange(state, (presentation) =>
        removeSlidesFn(presentation, action.payload.slideIds),
      );
      fixActiveSlide(state);
    },
    moveSlide: (
      state,
      action: PayloadAction<{ slideId: string; newIndex: number }>,
    ) => {
      applyChange(state, (presentation) =>
        moveSlideFn(
          presentation,
          action.payload.slideId,
          action.payload.newIndex,
        ),
      );
    },
    duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
      applyChange(state, (presentation) =>
        duplicateSlideFn(presentation, action.payload.slideId),
      );
    },
    setSlideBackgroundColor: (
      state,
      action: PayloadAction<BackgroundColorParams>,
    ) => {
      applyChange(state, (presentation) =>
        changeSlideBackgroundColor(presentation, action.payload),
      );
    },
    setSlideBackgroundImage: (
      state,
      action: PayloadAction<BackgroundImageParams>,
    ) => {
      applyChange(state, (presentation) =>
        changeSlideBackgroundImage(presentation, action.payload),
      );
    },
    setSlideBackgroundGradient: (
      state,
      action: PayloadAction<BackgroundGradientParams>,
    ) => {
      applyChange(state, (presentation) =>
        changeSlideBackgroundGradient(presentation, action.payload),
      );
    },
    clearSlideBackground: (
      state,
      action: PayloadAction<ResetBackgroundParams>,
    ) => {
      applyChange(state, (presentation) =>
        resetSlideBackground(presentation, action.payload),
      );
    },

    addTextObject: (state, action: PayloadAction<AddTextParams>) => {
      applyChange(state, (presentation) =>
        addTextToSlide(presentation, action.payload),
      );
    },
    addImageObject: (state, action: PayloadAction<AddImageParams>) => {
      applyChange(state, (presentation) =>
        addImageToSlide(presentation, action.payload),
      );
    },
    removeObjects: (state, action: PayloadAction<RemoveObjectsParams>) => {
      applyChange(state, (presentation) =>
        removeObjectsFromPresentation(presentation, action.payload),
      );
    },
    moveObjects: (state, action: PayloadAction<MoveObjectsParams>) => {
      applyChange(state, (presentation) =>
        moveObjectsInPresentation(presentation, action.payload),
      );
    },
    resizeObject: (state, action: PayloadAction<ResizeObjectParams>) => {
      applyChange(state, (presentation) =>
        resizeObjectInPresentation(presentation, action.payload),
      );
    },
    updateTextObjectStyle: (
      state,
      action: PayloadAction<UpdateTextStyleParams>,
    ) => {
      applyChange(state, (presentation) =>
        updateTextStyleInPresentation(presentation, action.payload),
      );
    },
  },
});

export const {
  setPresentation,
  setActiveSlide,
  setPreviewMode,
  undo,
  redo,
  updatePresentationName,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  addTextObject,
  addImageObject,
  removeObjects,
  moveObjects,
  resizeObject,
  updateTextObjectStyle,
} = presentationSlice.actions;

export default presentationSlice.reducer; // функция нужна, чтобы подключить это состояние к главному магазину Redux (configureStore)
