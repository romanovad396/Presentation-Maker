import type { Slide, Background } from "../types/slide.js";

// Временное смещение объектов во время перетаскивания
type DragPreview = {
  objectIds: string[];
  dx: number;
  dy: number;
};

// Временный размер объекта во время изменения размера
type ResizePreview = {
  objectId: string;
  width: number;
  height: number;
};

// Временный стиль текста, пока пользователь выбирает цвет в палитре
type TextStylePreview = {
  objectId: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
};

type Previews = {
  drag: DragPreview | null;
  resize: ResizePreview | null;
  textStyle: TextStylePreview | null;
  background: Background | null; // временный фон, пока пользователь выбирает цвет
};

// Возвращает слайд с учётом незавершённого действия пользователя
// Сама модель презентации при этом не меняется - это только  для отрисовки черновика
function getPreviewSlide(slide: Slide, previews: Previews): Slide {
  const { drag, resize, textStyle, background } = previews;

  // Черновиков нет - показываем слайд как есть
  if (!drag && !resize && !textStyle && !background) {
    return slide;
  }

  const objects = slide.objects.map((object) => {
    if (drag && drag.objectIds.includes(object.id)) {
      return { ...object, x: object.x + drag.dx, y: object.y + drag.dy };
    }
    if (resize && resize.objectId === object.id) {
      return { ...object, width: resize.width, height: resize.height };
    }
    if (
      textStyle &&
      textStyle.objectId === object.id &&
      object.type === "text"
    ) {
      return {
        ...object,
        fontFamily: textStyle.fontFamily,
        fontSize: textStyle.fontSize,
        fontColor: textStyle.fontColor,
      };
    }
    return object;
  });

  return { ...slide, background: background ?? slide.background, objects }; // если есть черновик фона, показываем его, иначе сохранённый
}

export type { DragPreview, ResizePreview, TextStylePreview, Previews };
export { getPreviewSlide };
