import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react"; // тип, к-ый проверяет передали ли реф и что внутри лежит DOM-элемент/null
import { dispatch } from "../../editor.js";
import { moveObjectsInPresentation } from "../../functions/modifiers.js";
import type { DragPreview } from "../../functions/preview.js";
import type { Slide } from "../../types/slide.js";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../../constant.js";

// Что хук получает снаружи
type UseDragAndDropParams = {
  slideRef: RefObject<HTMLElement | null>; // элемент слайда: от его левого верхнего угла считаем координаты мыши
  slide: Slide | null;
  selectedObjectIds: string[];
};

// Что хук отдаёт наружу
type UseDragAndDropResult = {
  startDrag: (objectId: string, clientX: number, clientY: number) => void; // вызываем при mousedown на объекте
  wasJustDragged: () => boolean; // true, если сейчас закончилось перетаскивание и ближайший click нужно игнорировать
  dragPreview: DragPreview | null; // временное смещение для отрисовки, пока кнопка мыши зажата
};

// Данные текущего перетаскивания
type DragState = {
  slideId: string;
  objectIds: string[];
  startMouseX: number; // координаты мыши (в системе слайда) в момент нажатия
  startMouseY: number;
  // Насколько можно сдвинуть группу, чтобы она не вышла за границы слайда
  minDx: number;
  maxDx: number;
  minDy: number;
  maxDy: number;
  // Последнее смещение, которое мы показали на экране
  dx: number;
  dy: number;
};

// Ограничивает число value диапазоном от min до max
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function useDragAndDrop({
  slideRef,
  slide,
  selectedObjectIds,
}: UseDragAndDropParams): UseDragAndDropResult {
  // Пока кнопка зажата, смещение хранится только здесь, а не в модели презентации
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const dragStateRef = useRef<DragState | null>(null); // null - значит, сейчас ничего не перетаскиваем
  const justDraggedRef = useRef(false); // Нужна, чтобы после перемещения не принять завершающий клик за новое выделение
  const stopListeningRef = useRef<(() => void) | null>(null); // функция, которая отписывает document от mousemove и mouseup

  // Если компонент исчез прямо во время перетаскивания, обязательно отписываемся от document
  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

  // Начинаем перетаскивание выделенных объектов
  const startDrag = useCallback(
    (objectId: string, clientX: number, clientY: number): void => {
      if (
        !slide ||
        !selectedObjectIds.includes(objectId) ||
        !slideRef.current
      ) {
        return;
      }

      const movingObjects = slide.objects.filter((object) =>
        selectedObjectIds.includes(object.id),
      );
      if (movingObjects.length === 0) {
        return;
      }

      stopListeningRef.current?.(); // убираем прежние обработчики, если они остались

      const rect = slideRef.current.getBoundingClientRect(); // нужно для перевода координат курсора относительно окна браузера в координаты слайда

      // Рамка, в которую вписаны все перемещаемые объекты
      const minX = Math.min(...movingObjects.map((object) => object.x)); // ищет самую левую координату среди всех выделенных фигур
      const minY = Math.min(...movingObjects.map((object) => object.y));
      const maxX = Math.max(
        ...movingObjects.map((object) => object.x + object.width),
      ); // ищет самый правый край (координата Х + ширина фигуры) среди всех фигур
      const maxY = Math.max(
        ...movingObjects.map((object) => object.y + object.height),
      );

      // Запоминаем данные на момент начала перемещения
      dragStateRef.current = {
        slideId: slide.id,
        objectIds: movingObjects.map((object) => object.id),
        startMouseX: clientX - rect.left, // координаты мыши относительно левого верхнего угла слайда
        startMouseY: clientY - rect.top,
        // Math.min и Math.max - нужны, чтобы объект, который уже торчит за краем, можно было вернуть внутрь
        minDx: Math.min(0, -minX), // если самая левая фигура стоит на X = 100, значит, мы можем сдвинуть всю группу влево максимум на -100
        maxDx: Math.max(0, SLIDE_WIDTH - maxX),
        minDy: Math.min(0, -minY),
        maxDy: Math.max(0, SLIDE_HEIGHT - maxY),
        dx: 0,
        dy: 0,
      };

      // Обрабатываем движение мыши на всём документе
      function handleMouseMove(event: MouseEvent): void {
        const dragState = dragStateRef.current;

        if (!dragState || !slideRef.current) {
          return;
        }

        const currentRect = slideRef.current.getBoundingClientRect();
        const currentMouseX = event.clientX - currentRect.left; // координаты курсора относительно левого верхнего угла слайда
        const currentMouseY = event.clientY - currentRect.top;

        // Насколько мышь сместилась от точки нажатия
        const mouseDx = currentMouseX - dragState.startMouseX;
        const mouseDy = currentMouseY - dragState.startMouseY;

        if (mouseDx !== 0 || mouseDy !== 0) {
          justDraggedRef.current = true; // мышь двигалась - это перетаскивание, а не простой клик
        }

        // Курсор может уйти за слайд, но объекты остановятся у его края
        const dx = clamp(mouseDx, dragState.minDx, dragState.maxDx);
        const dy = clamp(mouseDy, dragState.minDy, dragState.maxDy);

        // Ничего не обновляем, если смещение не изменилось
        if (dx === dragState.dx && dy === dragState.dy) {
          return;
        }

        dragState.dx = dx;
        dragState.dy = dy;

        setDragPreview({ objectIds: dragState.objectIds, dx, dy });
      }

      // Завершаем перетаскивание
      function handleMouseUp(): void {
        const dragState = dragStateRef.current;

        dragStateRef.current = null;
        stopListening();
        setDragPreview(null); // временное смещение больше не нужно

        if (dragState && (dragState.dx !== 0 || dragState.dy !== 0)) {
          dispatch(moveObjectsInPresentation, {
            slideId: dragState.slideId,
            objectIds: dragState.objectIds,
            dx: dragState.dx,
            dy: dragState.dy,
          });
        }

        // Браузер присылает click сразу после mouseup. Сбрасываем флаг, когда этот click уже обработан, т.е выполняет код в последнюю очередь
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 0);
      }

      // Отписываемся от событий документа
      function stopListening(): void {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        stopListeningRef.current = null;
      }

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      stopListeningRef.current = stopListening;
    },
    [slide, selectedObjectIds, slideRef],
  );

  const wasJustDragged = useCallback((): boolean => justDraggedRef.current, []);

  return { startDrag, wasJustDragged, dragPreview };
}

export { useDragAndDrop };
