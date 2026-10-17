import type { Slide } from "../types/slide.js";
import type { TextObject, ImageObject } from "../types/objects.js";
import { generateId } from "./utils.js";

function addTextObject(
  slide: Slide,
  obj: Omit<TextObject, "id">, // взять тип TextObject, но убрать из него свойство id
): Slide {
  const newObject: TextObject = {
    id: generateId(),
    ...obj,
  };
  return {
    ...slide,
    objects: [...slide.objects, newObject],
  };
}

function addImageObject(
  slide: Slide,
  imageUrl: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Slide {
  const newObject: ImageObject = {
    id: generateId(),
    type: "image",
    imageUrl,
    x,
    y,
    width,
    height,
  };

  return {
    ...slide, // Копируем слайд
    objects: [...slide.objects, newObject],
  };
}
// Удаляет объект со слайда по его ID
function removeObject(slide: Slide, objectId: string): Slide {
  const objects = slide.objects.filter(
    // filter() создаёт новый массив и оставляет только подходящие объекты
    (object) => object.id !== objectId, // Оставляем объект, если его ID НЕ совпадает с удаляемым ID
  );
  return {
    ...slide,
    objects,
  };
}

function moveObject(
  slide: Slide,
  objectId: string,
  newX: number,
  newY: number,
): Slide {
  const objects = slide.objects.map(
    // map() перебирает все объекты слайда и создаёт новый массив объектов
    (object) => {
      if (object.id === objectId) {
        return {
          // Создаём копию найденного объекта
          ...object,
          x: newX,
          y: newY,
        };
      }
      return object; // Если это не нужный объект, оставляем его без изменений
    },
  );
  return {
    ...slide,
    objects,
  };
}

// Меняет размер объекта
function resizeObject(
  slide: Slide,
  objectId: string,
  newWidth: number,
  newHeight: number,
): Slide {
  return {
    ...slide,
    // Проходим по всем объектам и получаем новый массив
    objects: slide.objects.map((object) => {
      if (object.id === objectId) {
        return {
          ...object,
          width: newWidth,
          height: newHeight,
        };
      }
      return object;
    }),
  };
}

function updateTextObjectStyle(
  slide: Slide,
  objectId: string,
  fontFamily: string,
  fontSize: number,
  fontColor: string,
): Slide {
  const objects = slide.objects.map(
    // map() проходит по всем объектам и создаёт новый массив
    (object) => {
      // object — текущий объект
      if (object.id === objectId) {
        if (object.type === "text") {
          return {
            ...object,
            fontFamily,
            fontSize,
            fontColor,
          };
        }
      }
      return object; // Если это другой объект или объект не является текстом, оставляем его без изменений
    },
  );
  return {
    ...slide,
    objects,
  };
}

export {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
};
