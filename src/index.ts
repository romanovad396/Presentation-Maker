import type { Presentation } from "./types/presentation.js";
import type { Slide, Background, SlideObject } from "./types/slide.js";
import type { TextObject, ImageObject } from "./types/objects.js";

import {
  createPresentation,
  updatePresentationName,
  savePresentation,
  loadPresentation,
} from "./functions/presentation.js";
import {
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
} from "./functions/slide.js";
import {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
} from "./functions/objects.js";

export type {
  Presentation,
  Slide,
  Background,
  SlideObject,
  TextObject,
  ImageObject,
};

export {
  createPresentation,
  updatePresentationName,
  savePresentation,
  loadPresentation,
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
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
};
