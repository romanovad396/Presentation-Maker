import { describe, it, expect } from "vitest";

import {
  addSlide,
  removeSlides,
  moveSlide,
  setSlideBackgroundColor,
  clearSlideBackground,
} from "../functions/slide.js";

import { createPresentation } from "../functions/presentation.js";

describe("removeSlides", () => {
  // проверка удаления одного и нескольких слайдов
  it("should remove one slide", () => {
    const presentation = createPresentation("Моя презентация");
    const presentationWithSecondSlide = addSlide(presentation, "Слайд 2");
    const result = removeSlides(presentationWithSecondSlide, [
      presentationWithSecondSlide.slides[1].id,
    ]);
    expect(result.slides.length).toBe(1);
    expect(presentationWithSecondSlide.slides.length).toBe(2);
  });

  it("should remove several slides", () => {
    const presentation = createPresentation("Моя презентация");
    const slide2 = addSlide(presentation, "Слайд 2");
    const slide3 = addSlide(slide2, "Слайд 3");
    const result = removeSlides(slide3, [
      slide3.slides[1].id,
      slide3.slides[2].id,
    ]);
    expect(result.slides.length).toBe(1);
    expect(slide3.slides.length).toBe(3);
  });
});

describe("moveSlide", () => {
  // проверка перемещения в начало, конец, середину
  it("should move slide to the beginning", () => {
    const presentation = createPresentation("Моя презентация");
    const slide2 = addSlide(presentation, "Слайд 2");
    const slide3 = addSlide(slide2, "Слайд 3");
    const result = moveSlide(slide3, slide3.slides[2].id, 0);
    expect(result.slides[0].name).toBe("Слайд 3");
    expect(slide3.slides[0].name).toBe("Слайд 1");
  });

  it("should move slide to the end", () => {
    const presentation = createPresentation("Моя презентация");
    const slide2 = addSlide(presentation, "Слайд 2");
    const slide3 = addSlide(slide2, "Слайд 3");
    const result = moveSlide(slide3, slide3.slides[0].id, 2);
    expect(result.slides[2].name).toBe("Слайд 1");
    expect(slide3.slides[0].name).toBe("Слайд 1");
  });

  it("should move slide to the middle", () => {
    const presentation = createPresentation("Моя презентация");
    const slide2 = addSlide(presentation, "Слайд 2");
    const slide3 = addSlide(slide2, "Слайд 3");
    const result = moveSlide(slide3, slide3.slides[2].id, 1);
    expect(result.slides[1].name).toBe("Слайд 3");
    expect(slide3.slides[1].name).toBe("Слайд 2");
  });
});

describe("setSlideBackgroundColor", () => {
  it("should set slide background color", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const result = setSlideBackgroundColor(slide, "#ff0000");
    expect(result.background).toEqual({
      // сравнивает содержимое объектов ожидаемого и получившегося результата
      type: "color",
      color: "#ff0000",
    });
    expect(slide.background).toEqual({
      type: "none",
    });
  });
});

describe("clearSlideBackground", () => {
  it("should clear slide background", () => {
    const presentation = createPresentation("Моя презентация");
    const slide = presentation.slides[0];
    const slideWithColor = setSlideBackgroundColor(slide, "#ff0000");
    const result = clearSlideBackground(slideWithColor);
    expect(result.background).toEqual({
      type: "none",
    });
    expect(slideWithColor.background).toEqual({
      type: "color",
      color: "#ff0000",
    });
  });
});
