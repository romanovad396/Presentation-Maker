import { useCallback, useEffect, useRef, useState } from "react";
import { dispatch } from "../../editor.js";
import { resizeObjectInPresentation } from "../../functions/modifiers.js";
import type { ResizePreview } from "../../functions/preview.js";
import type { Slide } from "../../types/slide.js";

const MIN_SIZE = 30;

type UseResizeParams = {
  slide: Slide | null; // активный слайд: из него берём текущие размеры объекта
};

type UseResizeResult = {
  startResize: (objectId: string, clientX: number, clientY: number) => void; // вызываем при mousedown на маркере
  wasJustResized: () => boolean; // true, если сейчас закончился ресайз и ближайший click нужно игнорировать
  resizePreview: ResizePreview | null; // временный размер для отрисовки, пока кнопка мыши зажата
};

type ResizeState = {
  slideId: string;
  objectId: string;
  startWidth: number; // ширина и высота в момент нажатия на маркер
  startHeight: number;
  startMouseX: number; // координаты мыши в момент нажатия
  startMouseY: number;
  width: number; // последний размер, который мы показали на экране
  height: number;
};

function useResize({ slide }: UseResizeParams): UseResizeResult {
  // Локальное состояние для отрисовки
  const [resizePreview, setResizePreview] = useState<ResizePreview | null>(
    null,
  );

  const resizeStateRef = useRef<ResizeState | null>(null); // хранит актуальные значеня, не перерисовывая компонент при изменении
  const justResizedRef = useRef(false); // Нужна, чтобы после ресайза не принять завершающий клик за снятие выделения
  const stopListeningRef = useRef<(() => void) | null>(null); // функция, которая отписывает document от mousemove и mouseup

  // Если компонент исчез прямо во время ресайза, обязательно отписываемся от document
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

      stopListeningRef.current?.(); // убираем прежние обработчики

      // Запоминаем начальную ширину, высоту и координаты мыши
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
        // Math.max не даёт размеру стать меньше минимального
        const newWidth = Math.max(MIN_SIZE, state.startWidth + mouseDx);
        const newHeight = Math.max(MIN_SIZE, state.startHeight + mouseDy);

        // Если размер не изменился (уже упёрлись в минимум), ничего не делаем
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

      // Завершаем ресайз
      function handleMouseUp(): void {
        const state = resizeStateRef.current;

        resizeStateRef.current = null;
        stopListening();
        setResizePreview(null); // временный размер больше не нужен: сейчас он попадёт в модель

        // Если размер не изменился (обычный клик по маркеру), модель не трогаем
        if (
          state &&
          (state.width !== state.startWidth ||
            state.height !== state.startHeight)
        ) {
          dispatch(resizeObjectInPresentation, {
            slideId: state.slideId,
            objectId: state.objectId,
            width: state.width,
            height: state.height,
          });
        }

        // Браузер присылает click сразу после mouseup. Сбрасываем флаг, когда этот click уже обработан
        setTimeout(() => {
          justResizedRef.current = false;
        }, 0);
      }

      // Отписываемся от событий документа
      function stopListening(): void {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        stopListeningRef.current = null;
      }

      document.addEventListener("mousemove", handleMouseMove); // Слушаем мышь на всём документе, а не только на маркере
      document.addEventListener("mouseup", handleMouseUp);
      stopListeningRef.current = stopListening;
    },
    [slide],
  );

  const wasJustResized = useCallback((): boolean => justResizedRef.current, []);

  return { startResize, wasJustResized, resizePreview };
}

export { useResize };
