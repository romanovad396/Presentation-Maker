import type { Presentation } from "../types/presentation.js";
import type { Slide } from "../types/slide.js";
import type { TextObject } from "../types/objects.js";
import { setSlideBackgroundColor } from "./slide.js";
import {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
} from "./objects.js";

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

type RemoveObjectsParams = {
  slideId: string;
  objectIds: string[];
};

type MoveObjectsParams = {
  slideId: string;
  objectIds: string[];
  dx: number;
  dy: number;
};

type ResizeObjectParams = {
  slideId: string;
  objectId: string;
  width: number;
  height: number;
};

type UpdateTextStyleParams = {
  slideId: string;
  objectId: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
};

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

// Удаляет сразу все переданные объекты в одной операции
// На каждом шаге убирает по одному объекту, возвращая обновленный слайд
function removeObjectsFromPresentation(
  presentation: Presentation,
  params: RemoveObjectsParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) => {
    let result = slide;
    for (const objectId of params.objectIds) {
      result = removeObject(result, objectId);
    }
    return result;
  });
}

// Сдвигает объекты слайда на dx, dy от их текущего положения
// moveObject ставит объект в новую точку, поэтому новую точку считаем сами
function moveObjectsOnSlide(
  slide: Slide,
  objectIds: string[],
  dx: number,
  dy: number,
): Slide {
  let result = slide;
  for (const object of slide.objects) {
    if (objectIds.includes(object.id)) {
      result = moveObject(result, object.id, object.x + dx, object.y + dy);
    }
  }
  return result;
}

// То же самое, но для dispatch: принимает презентацию и один объект с параметрами
function moveObjectsInPresentation(
  presentation: Presentation,
  params: MoveObjectsParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) =>
    moveObjectsOnSlide(slide, params.objectIds, params.dx, params.dy),
  );
}

// Меняет размер одного объекта. resizeObject ставит новую ширину и высоту
function resizeObjectInPresentation(
  presentation: Presentation,
  params: ResizeObjectParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) =>
    resizeObject(slide, params.objectId, params.width, params.height),
  );
}

// Меняет шрифт, размер и цвет одного текстового объекта
function updateTextStyleInPresentation(
  presentation: Presentation,
  params: UpdateTextStyleParams,
): Presentation {
  return updateSlide(presentation, params.slideId, (slide) =>
    updateTextObjectStyle(
      slide,
      params.objectId,
      params.fontFamily,
      params.fontSize,
      params.fontColor,
    ),
  );
}

export {
  changeSlideBackgroundColor,
  addTextToSlide,
  addImageToSlide,
  removeObjectsFromPresentation,
  moveObjectsOnSlide,
  moveObjectsInPresentation,
  resizeObjectInPresentation,
  updateTextStyleInPresentation,
};
