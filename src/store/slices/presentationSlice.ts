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
}

const initialState: PresentationState = {
  presentation: null, // пока презентация не загружена
  activeSlideId: null,
  isPreviewMode: false,
};

// Применяет чистую функцию к презентации в состоянии
// Все изменения презентации идут через неё
function applyChange(
  state: PresentationState,
  change: (presentation: Presentation) => Presentation,
): void {
  if (!state.presentation) {
    return;
  }
  state.presentation = change(state.presentation);
}

// Если активный слайд пропал (удалили), активным становится первый слайд, если слайдов нет - null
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
    // Загружает презентацию в store (при запуске приложения)
    setPresentation: (state, action: PayloadAction<Presentation>) => {
      // state - текущее состояние (можно менять напрямую)
      // action.payload — это данные, которые пришли извне (сама презентация)
      state.presentation = action.payload;
      state.activeSlideId = action.payload.slides[0]?.id ?? null;
    },
    // Делает слайд активным по клику пользователя
    setActiveSlide: (state, action: PayloadAction<string>) => {
      state.activeSlideId = action.payload;
    },
    // Включает или выключает режим предпросмотра
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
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

    // Объекты на слайде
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
