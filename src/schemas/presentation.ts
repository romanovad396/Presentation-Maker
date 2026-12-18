// Zod-схемы + z.infer для типов
import { z } from "zod";

const BackgroundSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("none") }),

  z.object({
    type: z.literal("color"),
    color: z.string(),
  }),

  z.object({
    type: z.literal("image"),
    imageUrl: z.string(),
  }),

  z.object({
    type: z.literal("gradient"),
    colors: z.array(z.string()),
    angle: z.number(),
  }),
]);

// Поля, которые есть у текста и картинки на слайде
const ObjectPositionSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});

const TextObjectSchema = ObjectPositionSchema.extend({
  type: z.literal("text"),
  content: z.string(),
  fontFamily: z.string(),
  fontSize: z.number(),
  fontColor: z.string(),
});

const ImageObjectSchema = ObjectPositionSchema.extend({
  type: z.literal("image"),
  imageUrl: z.string(),
});

const SlideObjectSchema = z.discriminatedUnion("type", [
  TextObjectSchema,
  ImageObjectSchema,
]);

const SlideSchema = z.object({
  id: z.string(),
  name: z.string(),
  background: BackgroundSchema,
  objects: z.array(SlideObjectSchema),
});

const PresentationSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(200),
  slides: z.array(SlideSchema),
});

// Выводит тип TypeScript из схемы
type TextObject = z.infer<typeof TextObjectSchema>;
type ImageObject = z.infer<typeof ImageObjectSchema>;
type Background = z.infer<typeof BackgroundSchema>;
type SlideObject = z.infer<typeof SlideObjectSchema>;
type Slide = z.infer<typeof SlideSchema>;
type Presentation = z.infer<typeof PresentationSchema>;

export { BackgroundSchema, SlideObjectSchema, SlideSchema, PresentationSchema };

export type {
  TextObject,
  ImageObject,
  Background,
  SlideObject,
  Slide,
  Presentation,
};
