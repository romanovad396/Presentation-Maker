import type { Presentation } from "../types/presentation.js";
import type { Slide } from "../types/slide.js";
import { generateId } from "./utils.js";

function createDefaultSlide(slideName: string): Slide {
  return {
    id: generateId(),
    name: slideName,
    background: { type: "none" },
    objects: [],
  };
}

function addSlide(
  presentation: Presentation,
  slideName?: string, // передавать его необязательно
): Presentation {
  const newSlide = createDefaultSlide(
    slideName || `Слайд ${presentation.slides.length + 1}`, // Возьмет slideName, если он есть, если его нет использует второе - Слайд + (количество элементов в массиве типа presentation + 1)
  );

  return {
    ...presentation,
    slides: [...presentation.slides, newSlide], // берёт все старые слайды из массива и добавляет в конец новый
  };
}

function removeSlides(
  presentation: Presentation,
  slideIds: string[],
): Presentation {
  const slides = presentation.slides.filter(
    // filter() отфильтрует массив всех слайдов презентации и оставляет подходящие элементы
    (slide) => !slideIds.includes(slide.id), // includes() - проверяет, есть ли такое значение id текущего слайда внутри массива, создаем новый массив, в который попадут все слайды, кроме тех, чьи ID передали для удаления
  );
  return {
    ...presentation,
    slides,
  };
}

function moveSlide(
  presentation: Presentation,
  slideId: string,
  newIndex: number,
): Presentation {
  const slides = [...presentation.slides]; // Создаём копию массива слайдов презентации
  const oldIndex = slides.findIndex((slide) => slide.id === slideId); // findIndex() ищет номер позиции нужного слайда, если не найден - получаем -1, совпадает ли ID текущего слайда с ID слайда, который мы хотим переместить
  if (oldIndex === -1) {
    return presentation;
  }
  const slide = slides[oldIndex];
  slides.splice(oldIndex, 1); // splice(oldIndex, 1) - удаляет один слайд со старого места
  slides.splice(newIndex, 0, slide); // 0 - ничего там не удаляем, slide - вставляем наш слайд
  return {
    ...presentation,
    slides,
  };
}

function duplicateSlide(
  presentation: Presentation,
  slideId: string,
): Presentation {
  const slide = presentation.slides.find((slide) => slide.id === slideId); // find() возвращает найденный слайд или undefined, если такого слайда нет, === возвращает boolean
  if (!slide) {
    return presentation;
  }

  const duplicatedSlide: Slide = {
    id: generateId(),
    name: `${slide.name} копия`,
    background: slide.background,
    objects: [...slide.objects],
  };

  return {
    ...presentation,
    slides: [
      ...presentation.slides,
      duplicatedSlide, // Старые слайды остаются и в конец добавляется копия
    ],
  };
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
  return {
    ...slide,
    background: {
      type: "color",
      color,
    },
  };
}

function setSlideBackgroundImage(slide: Slide, imageUrl: string): Slide {
  return {
    ...slide,
    background: {
      type: "image",
      imageUrl,
    },
  };
}

function setSlideBackgroundGradient(
  slide: Slide,
  colors: string[],
  angle?: number,
): Slide {
  return {
    ...slide,
    background: {
      type: "gradient",
      colors,
      angle: angle || 0, // Если угол не передали, используем значение 0
    },
  };
}

function clearSlideBackground(slide: Slide): Slide {
  return {
    ...slide,
    background: {
      type: "none",
    },
  };
}

export {
  createDefaultSlide,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
};
