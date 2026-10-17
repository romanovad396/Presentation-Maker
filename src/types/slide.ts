import type { TextObject, ImageObject } from "./objects.js";

type Background =
  | { type: "none" }
  | { type: "color"; color: string }
  | { type: "image"; imageUrl: string }
  | { type: "gradient"; colors: string[]; angle: number };

type SlideObject = TextObject | ImageObject;

type Slide = {
  id: string;
  name: string;
  background: Background;
  objects: SlideObject[]; // objects - это массив, внутри которого могут находиться TextObject или ImageObject
};

export { Slide, Background, SlideObject };
