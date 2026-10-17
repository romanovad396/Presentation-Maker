// Рисует слайд целиком: фон и все объекты на нём
import type { CSSProperties } from "react";
import type { Slide, Background } from "../../types/slide.js";
import { SlideObject } from "../SlideObject/SlideObject.js";
import styles from "./SlidePreview.module.css";

type SlidePreviewProps = {
  slide: Slide;
};

// По типу фона возвращает нужные CSS-стили
function getBackgroundStyle(background: Background): CSSProperties {
  switch (background.type) {
    case "none":
      return { backgroundColor: "#ffffff" };
    case "color":
      return { backgroundColor: background.color };
    case "image":
      return {
        backgroundImage: `url("${background.imageUrl}")`,
        backgroundSize: "cover", // картинка растягивается так, чтобы закрыть слайд целиком
        backgroundPosition: "center",
      };
    case "gradient":
      return {
        backgroundImage: `linear-gradient(${background.angle}deg, ${background.colors.join(", ")})`, // colors.join(", ") склеивает массив в строку
      };
  }
}

function SlidePreview({ slide }: SlidePreviewProps) {
  return (
    // берёт массив объектов слайда и превращает каждый в компонент <SlideObject />
    <div className={styles.slide} style={getBackgroundStyle(slide.background)}>
      {slide.objects.map((object) => (
        <SlideObject key={object.id} object={object} />
      ))}
    </div>
  );
}

export { SlidePreview };
