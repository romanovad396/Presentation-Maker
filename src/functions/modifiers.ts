import type { Presentation } from "../types/presentation.js";
import type { Slide } from "../types/slide.js";
import type { TextObject } from "../types/objects.js";
import { setSlideBackgroundColor } from "./slide.js";
import { addTextObject, addImageObject } from "./objects.js";

type BackgroundColorParams = {
  slideId: string;
  color: string;
};

type AddTextParams = Omit<TextObject, "id"> & {
  slideId: string;
};

type AddImageParams = {
  slideId: string;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

// Применяет функцию change к слайду с нужным id, остальные слайды не трогает
function updateSlide(
  presentation: Presentation,
  slideId: string,
  change: (slide: Slide) => Slide,
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === slideId ? change(slide) : slide,
    ),
  };
}

function changeSlideBackgroundColor(
  presentation: Presentation,
  params: BackgroundColorParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) =>
    setSlideBackgroundColor(slide, params.color),
  );
}

function addTextToSlide(
  presentation: Presentation,
  params: AddTextParams,
): Presentation {
  // Отделяем slideId, остальное это параметры самого текста
  const { slideId, ...textParams } = params;
  return updateSlide(presentation, slideId, (slide) =>
    addTextObject(slide, textParams),
  );
}

function addImageToSlide(
  presentation: Presentation,
  params: AddImageParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) =>
    addImageObject(
      slide,
      params.imageUrl,
      params.x,
      params.y,
      params.width,
      params.height,
    ),
  );
}

export { changeSlideBackgroundColor, addTextToSlide, addImageToSlide };
