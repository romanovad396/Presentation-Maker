// рисует один объект на слайде: текст или картинку
import type { CSSProperties } from "react"; // тип для объекта со стилями
import type { SlideObject as SlideObjectModel } from "../../types/slide.js"; // as меняет только локальное имя в этом файле
import styles from "./SlideObject.module.css"; // Vite превращает классы из файла в уникальные имена, чтобы они не пересекались с чужими

const HANDLE_SIZE = 10;

type SlideObjectProps = {
  object: SlideObjectModel;
  isSelected?: boolean;
  onSelect?: (objectId: string, shiftKey: boolean) => void; // Передаёт ID объекта и информацию о нажатом Shift
  onDragStart?: (objectId: string, clientX: number, clientY: number) => void; // Начало перетаскивания объекта
  onResizeStart?: (objectId: string, clientX: number, clientY: number) => void; // Начало изменения размера объекта
};

function SlideObject({
  object,
  isSelected = false,
  onSelect,
  onDragStart,
  onResizeStart,
}: SlideObjectProps) {
  // Положение и размер - общие для текста и картинки
  const positionStyle: CSSProperties = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
  };

  // Маркер ресайза в правом нижнем углу выделенного объекта
  // Это отдельный div рядом с объектом
  const resizeHandle =
    isSelected && onResizeStart ? (
      <div
        className={styles.resizeHandle}
        // чтобы квадратик не вылезал за границы
        style={{
          left: object.x + object.width - HANDLE_SIZE,
          top: object.y + object.height - HANDLE_SIZE,
        }}
        onMouseDown={(event) => {
          event.preventDefault(); // не даём браузеру выделять текст
          event.stopPropagation(); // нажатие на маркер не должно дойти до слайда
          onResizeStart(object.id, event.clientX, event.clientY);
        }}
        onClick={(event) => event.stopPropagation()} // клик по маркеру не должен снимать выделение
      />
    ) : null;

  if (object.type === "text") {
    return (
      <>
        <div
          className={
            isSelected ? `${styles.text} ${styles.selected}` : styles.text
          }
          onClick={
            onSelect
              ? (event) => {
                  event.stopPropagation(); // останавливает распространение клика к родительскому элементу
                  onSelect(object.id, event.shiftKey);
                }
              : undefined
          }
          onMouseDown={(event) => {
            event.preventDefault(); // Не даём браузеру выделять текст вместо перетаскивания
            onDragStart?.(object.id, event.clientX, event.clientY);
          }}
          style={{
            ...positionStyle,
            fontFamily: object.fontFamily,
            fontSize: object.fontSize,
            color: object.fontColor,
          }}
        >
          {object.content}
        </div>
        {resizeHandle}
      </>
    );
  }

  return (
    <>
      <img
        className={
          isSelected ? `${styles.image} ${styles.selected}` : styles.image
        }
        src={object.imageUrl}
        alt=""
        onClick={
          onSelect
            ? (event) => {
                event.stopPropagation();
                onSelect(object.id, event.shiftKey);
              }
            : undefined
        }
        onMouseDown={(event) => {
          event.preventDefault(); // Отменяем стандартное перетаскивание изображения браузером
          onDragStart?.(object.id, event.clientX, event.clientY);
        }}
        style={positionStyle}
      />
      {resizeHandle}
    </>
  );
}

export { SlideObject };
