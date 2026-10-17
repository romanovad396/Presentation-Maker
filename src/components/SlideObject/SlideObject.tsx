// рисует один объект на слайде: текст или картинку
import type { CSSProperties } from "react"; // тип для объекта со стилями
import type { SlideObject as SlideObjectModel } from "../../types/slide.js"; // as меняет только локальное имя в этом файле
import styles from "./SlideObject.module.css"; // Vite превращает классы из файла в уникальные имена, чтобы они не пересекались с чужими

type SlideObjectProps = {
  object: SlideObjectModel; // TextObject | ImageObject
};

function SlideObject({ object }: SlideObjectProps) {
  // Положение и размер - общие для текста и картинки
  const positionStyle: CSSProperties = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
  };

  if (object.type === "text") {
    return (
      <div
        className={styles.text} // дает класс text из файла со стилями
        style={{
          ...positionStyle,
          fontFamily: object.fontFamily,
          fontSize: object.fontSize,
          color: object.fontColor,
        }}
      >
        {object.content}
      </div>
    );
  }

  return (
    <img
      className={styles.image}
      src={object.imageUrl}
      alt=""
      style={positionStyle}
    />
  );
}

export { SlideObject };
