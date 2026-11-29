import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useAppDispatch } from "../../store/hooks.js";
import { moveObjects } from "../../store/slices/presentationSlice.js";
import type { DragPreview } from "../../functions/preview.js";
import type { Slide } from "../../types/slide.js";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../../constant.js";

type UseDragAndDropParams = {
  slideRef: RefObject<HTMLElement | null>;
  slide: Slide | null;
  selectedObjectIds: string[];
};

type UseDragAndDropResult = {
  startDrag: (objectId: string, clientX: number, clientY: number) => void;
  wasJustDragged: () => boolean; // true, если сейчас закончилось перетаскивание и ближайший click нужно игнорировать
  dragPreview: DragPreview | null; // временное смещение для отрисовки, пока кнопка мыши зажата
};

// Данные текущего перетаскивания
type DragState = {
  slideId: string;
  objectIds: string[];
  startMouseX: number;
  startMouseY: number;
  minDx: number;
  maxDx: number;
  minDy: number;
  maxDy: number;
  dx: number;
  dy: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function useDragAndDrop({
  slideRef,
  slide,
  selectedObjectIds,
}: UseDragAndDropParams): UseDragAndDropResult {
  const dispatch = useAppDispatch();

  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const dragStateRef = useRef<DragState | null>(null);
  const justDraggedRef = useRef(false); // после перемещения не принять завершающий клик за новое выделение
  const stopListeningRef = useRef<(() => void) | null>(null);

  // Если компонент исчез во время перетаскивания, отписываемся от document
  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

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

      stopListeningRef.current?.();

      const rect = slideRef.current.getBoundingClientRect();

      // Рамка, в которую вписаны все перемещаемые объекты
      const minX = Math.min(...movingObjects.map((object) => object.x));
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
        startMouseX: clientX - rect.left,
        startMouseY: clientY - rect.top,
        minDx: Math.min(0, -minX),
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
        const currentMouseX = event.clientX - currentRect.left;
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

        if (dx === dragState.dx && dy === dragState.dy) {
          return;
        }

        dragState.dx = dx;
        dragState.dy = dy;

        setDragPreview({ objectIds: dragState.objectIds, dx, dy });
      }

      function handleMouseUp(): void {
        const dragState = dragStateRef.current;

        dragStateRef.current = null;
        stopListening();
        setDragPreview(null);

        if (dragState && (dragState.dx !== 0 || dragState.dy !== 0)) {
          dispatch(
            moveObjects({
              slideId: dragState.slideId,
              objectIds: dragState.objectIds,
              dx: dragState.dx,
              dy: dragState.dy,
            }),
          );
        }

        // Браузер присылает click сразу после mouseup. Сбрасываем флаг, когда этот click уже обработан, т.е выполняет код в последнюю очередь
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 0);
      }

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
