import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch } from "../../store/hooks.js";
import { resizeObject } from "../../store/slices/presentationSlice.js";
import type { ResizePreview } from "../../functions/preview.js";
import type { Slide } from "../../types/slide.js";

const MIN_SIZE = 30;

type UseResizeParams = {
  slide: Slide | null;
};

type UseResizeResult = {
  startResize: (objectId: string, clientX: number, clientY: number) => void;
  wasJustResized: () => boolean; // true, если сейчас закончился ресайз и ближайший click нужно игнорировать
  resizePreview: ResizePreview | null; // временный размер для отрисовки, пока кнопка мыши зажата
};

type ResizeState = {
  slideId: string;
  objectId: string;
  startWidth: number;
  startHeight: number;
  startMouseX: number;
  startMouseY: number;
  width: number; // последний размер, который мы показали на экране
  height: number;
};

function useResize({ slide }: UseResizeParams): UseResizeResult {
  const dispatch = useAppDispatch();

  // Локальное состояние для отрисовки
  const [resizePreview, setResizePreview] = useState<ResizePreview | null>(
    null,
  );

  const resizeStateRef = useRef<ResizeState | null>(null);
  const justResizedRef = useRef(false); // после ресайза не принять завершающий клик за снятие выделения
  const stopListeningRef = useRef<(() => void) | null>(null);

  // Если компонент исчез во время ресайза, отписываемся от document
  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

  // Начинаем изменение размера
  const startResize = useCallback(
    (objectId: string, clientX: number, clientY: number): void => {
      if (!slide) {
        return;
      }

      const object = slide.objects.find((item) => item.id === objectId);
      if (!object) {
        return;
      }

      stopListeningRef.current?.();

      resizeStateRef.current = {
        slideId: slide.id,
        objectId,
        startWidth: object.width,
        startHeight: object.height,
        startMouseX: clientX,
        startMouseY: clientY,
        width: object.width,
        height: object.height,
      };

      // Обрабатываем движение мыши на всём документе
      function handleMouseMove(event: MouseEvent): void {
        const state = resizeStateRef.current;

        if (!state) {
          return;
        }

        const mouseDx = event.clientX - state.startMouseX;
        const mouseDy = event.clientY - state.startMouseY;

        if (mouseDx !== 0 || mouseDy !== 0) {
          justResizedRef.current = true; // мышь двигалась - значит, это ресайз, а не простой клик
        }

        // Новый размер = начальный размер + насколько мышь сместилась от точки нажатия
        const newWidth = Math.max(MIN_SIZE, state.startWidth + mouseDx);
        const newHeight = Math.max(MIN_SIZE, state.startHeight + mouseDy);

        if (newWidth === state.width && newHeight === state.height) {
          return;
        }

        state.width = newWidth;
        state.height = newHeight;

        // Только локальное состояние для отрисовки
        setResizePreview({
          objectId: state.objectId,
          width: newWidth,
          height: newHeight,
        });
      }

      function handleMouseUp(): void {
        const state = resizeStateRef.current;

        resizeStateRef.current = null;
        stopListening();
        setResizePreview(null); // временный размер больше не нужен

        // Если размер не изменился, модель не трогаем
        if (
          state &&
          (state.width !== state.startWidth ||
            state.height !== state.startHeight)
        ) {
          dispatch(
            resizeObject({
              slideId: state.slideId,
              objectId: state.objectId,
              width: state.width,
              height: state.height,
            }),
          );
        }

        // Браузер присылает click сразу после mouseup. Сбрасываем флаг, когда этот click уже обработан
        setTimeout(() => {
          justResizedRef.current = false;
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
    [slide],
  );

  const wasJustResized = useCallback((): boolean => justResizedRef.current, []);

  return { startResize, wasJustResized, resizePreview };
}

export { useResize };
