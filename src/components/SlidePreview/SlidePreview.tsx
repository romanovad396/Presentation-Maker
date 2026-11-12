// Рисует слайд целиком: фон и все объекты на нём
import type { CSSProperties } from "react";
import type {
  Slide,
  Background,
  SlideObject as SlideObjectModel,
} from "../../types/slide.js";
import { SlideObject } from "../SlideObject/SlideObject.js";
import styles from "./SlidePreview.module.css";

type SlidePreviewProps = {
  slide: Slide;
  selectedObjectIds?: string[];
  onObjectClick?: (objectId: string, shiftKey: boolean) => void;
  onSlideClick?: () => void; // Обработчик клика по пустому месту слайда
  onObjectMouseDown?: (
    //Обработчик начала перетаскивания
    objectId: string,
    clientX: number, // экранные координаты курсора мыши
    clientY: number,
  ) => void;
  onObjectResizeStart?: (
    objectId: string,
    clientX: number,
    clientY: number,
  ) => void; // Начало изменения размера (нажатие на маркер)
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

// Одна общая рамка, в которую вписаны все выделенные объекты, вычисляются ее ширина, высота и координаты
function getGroupFrameStyle(objects: SlideObjectModel[]): CSSProperties {
  const left = Math.min(...objects.map((object) => object.x)); // находит среди массива выделенных объектов самую маленькую Х
  const top = Math.min(...objects.map((object) => object.y));
  const right = Math.max(...objects.map((object) => object.x + object.width));
  const bottom = Math.max(...objects.map((object) => object.y + object.height));

  return { left, top, width: right - left, height: bottom - top };
}

function SlidePreview({
  slide,
  selectedObjectIds = [],
  onObjectClick,
  onSlideClick,
  onObjectMouseDown,
  onObjectResizeStart,
}: SlidePreviewProps) {
  // Если выделено несколько объектов, рисуем одну общую рамку вместо отдельных рамок
  const selectedObjects = slide.objects.filter((object) =>
    selectedObjectIds.includes(object.id),
  );
  const isGroupSelection = selectedObjects.length > 1;

  return (
    // берёт массив объектов слайда и превращает каждый в компонент <SlideObject />
    <div
      className={styles.slide}
      style={getBackgroundStyle(slide.background)}
      onClick={onSlideClick}
    >
      {slide.objects.map((object) => (
        <SlideObject
          key={object.id}
          object={object}
          isSelected={
            !isGroupSelection && selectedObjectIds.includes(object.id)
          } // определяет, находится ли ID объекта в списке выделенных
          onSelect={onObjectClick} // передаёт событие клика в компонент, который управляет выделением
          onDragStart={onObjectMouseDown} //передать функцию onObjectMouseDown в компонент SlideObject под именем onDragStart
          onResizeStart={onObjectResizeStart} // передаём начало ресайза в SlideObject
        />
      ))}
      {isGroupSelection && (
        <div
          className={styles.groupFrame}
          style={getGroupFrameStyle(selectedObjects)}
        />
      )}
    </div>
  );
}

export { SlidePreview };
