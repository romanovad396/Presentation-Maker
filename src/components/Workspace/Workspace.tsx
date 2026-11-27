import type { Presentation } from "../../types/presentation.js";
import type { TextStylePreview } from "../../functions/preview.js";
import type { Background } from "../../types/slide.js";
import { useMemo, useRef, useState } from "react";
import { getPreviewSlide } from "../../functions/preview.js";
import { useSelection } from "../../hooks/UseSelection/useSelection.js";
import { useDragAndDrop } from "../../hooks/UseDragAndDrop/useDragAndDrop.js";
import { useResize } from "../../hooks/UseResize/useResize.js";
import { useDeleteKey } from "../../hooks/useDeleteKey/UseDeleteKey.js";
import { SlidePreview } from "../SlidePreview/SlidePreview.js";
import { SlideProperties } from "../SlideProperties/SlideProperties.js";
import styles from "./Workspace.module.css";

type WorkspaceProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
};

function Workspace({ presentation, selectedSlideId }: WorkspaceProps) {
  const selectedSlide =
    presentation.slides.find((slide) => slide.id === selectedSlideId) ?? null; // ?? - если слева undefined или null, превратит это жестко в null

  const slideWrapperRef = useRef<HTMLDivElement | null>(null); //ссылка-переменная, значение которой сохраняется между рендерами и при изменении не вызывает повторную перерисовку компонента

  const { selectedObjectIds, selectObject, clearSelection } =
    useSelection(selectedSlideId);
  const { startDrag, wasJustDragged, dragPreview } = useDragAndDrop({
    slideRef: slideWrapperRef,
    slide: selectedSlide,
    selectedObjectIds,
  });
  const { startResize, wasJustResized, resizePreview } = useResize({
    slide: selectedSlide,
  });
  useDeleteKey({
    slide: selectedSlide,
    selectedObjectIds,
    onDeleted: clearSelection,
  });

  // Временный стиль текста - пока пользователь выбирает цвет, он виден на слайде, а модель не меняется
  const [textStylePreview, setTextStylePreview] =
    useState<TextStylePreview | null>(null);

  // Временный фон - пока пользователь выбирает цвет, он виден на слайде
  const [backgroundPreview, setBackgroundPreview] = useState<Background | null>(
    null,
  );

  // Пока мышь зажата или открыта палитра, изменения видны на экране, а модель не меняется
  const visibleSlide = useMemo(
    () =>
      selectedSlide
        ? getPreviewSlide(selectedSlide, {
            drag: dragPreview,
            resize: resizePreview,
            textStyle: textStylePreview,
            background: backgroundPreview,
          })
        : null,
    [
      selectedSlide,
      dragPreview,
      resizePreview,
      textStylePreview,
      backgroundPreview,
    ],
  );

  // После перетаскивания или ресайза браузер присылает click: он не должен менять выделение
  function isAfterGesture(): boolean {
    return wasJustDragged() || wasJustResized();
  }

  // Обрабатывает обычный клик и Shift + клик по объекту
  function handleObjectClick(objectId: string, shiftKey: boolean): void {
    if (!isAfterGesture()) {
      selectObject(objectId, shiftKey);
    }
  }

  // Снимает выделение при клике по пустому месту слайда
  function handleSlideClick(): void {
    if (!isAfterGesture()) {
      clearSelection();
    }
  }

  if (!selectedSlide || !visibleSlide) {
    return (
      <div className={styles.workspace}>
        <div className={styles.slideArea}>
          <p className={styles.empty}>
            Нажмите «+ Слайд», чтобы добавить новый слайд.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.slideArea}>
        <div className={styles.slideWrapper} ref={slideWrapperRef}>
          <SlidePreview
            slide={visibleSlide}
            selectedObjectIds={selectedObjectIds}
            onObjectClick={handleObjectClick}
            onSlideClick={handleSlideClick}
            onObjectMouseDown={startDrag}
            onObjectResizeStart={startResize}
          />
        </div>
      </div>
      <SlideProperties
        slide={selectedSlide}
        selectedObjectIds={selectedObjectIds}
        onTextStylePreview={setTextStylePreview}
        onBackgroundPreview={setBackgroundPreview}
      />
    </div>
  );
}

export { Workspace };
