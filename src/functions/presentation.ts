import type { Presentation } from "../types/presentation.js";
import type { Slide } from "../types/slide.js";
import { generateId } from "./utils.js";

function createDefaultSlide(): Slide {
  return {
    id: generateId(),
    name: "Слайд 1",
    background: { type: "none" },
    objects: [],
  };
}

function createPresentation(name: string): Presentation {
  const defaultSlide = createDefaultSlide();

  return {
    id: generateId(),
    name,
    slides: [defaultSlide],
  };
}

function updatePresentationName(
  presentation: Presentation,
  name: string,
): Presentation {
  return {
    ...presentation, // Возьмет все свойства существующей презентации и скопирует их сюда, не изменяя старую
    name,
  };
}

function savePresentation(presentation: Presentation): string {
  return JSON.stringify(presentation, null, 2); // JSON.stringify(что преобразовать, replacer, отступы) превращает объект JavaScript/TypeScript в текст JSON, null -  ничего дополнительно не заменяет и просто преобразует весь объект в json как есть
}

function loadPresentation(json: string): Presentation {
  return JSON.parse(json) as Presentation; // json - строку переводит обратно в объект и указывает тип Presentation для TypeScript
}

export {
  createPresentation,
  updatePresentationName,
  savePresentation,
  loadPresentation,
};
