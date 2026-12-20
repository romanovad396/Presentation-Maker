// Получение данных из Redux
import type { RootState } from "../index.js";

export const getPresentation = (state: RootState) =>
  state.presentation.presentation;

export const getActiveSlideId = (state: RootState) =>
  state.presentation.activeSlideId;

export const getIsPreviewMode = (state: RootState) =>
  state.presentation.isPreviewMode;

export const getCanUndo = (state: RootState) =>
  state.presentation.past.length > 0;

export const getCanRedo = (state: RootState) =>
  state.presentation.future.length > 0;

// Проверка наличия презентации
export const getHasPresentation = (state: RootState) =>
  getPresentation(state) !== null;

export const getSlides = (state: RootState) => getPresentation(state)?.slides;

export const getActiveSlide = (state: RootState) => {
  const id = getActiveSlideId(state);

  return getSlides(state)?.find((slide) => slide.id === id) ?? null;
};
