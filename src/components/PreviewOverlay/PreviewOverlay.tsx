import type { Presentation } from "../../types/presentation.js";
import type { Slide } from "../../types/slide.js";
import { SlidePreview } from "../SlidePreview/SlidePreview.js";
import { Button } from "../Button/Button.js";
import styles from "./PreviewOverlay.module.css";
import { useEscapeKey } from "../../hooks/UseEscapeKey/useEscapeKey.js";
import { useWindowSize } from "../../hooks/UseWindowSize/useWindowSize.js";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../../constant.js";

// Высота нижней панели с кнопками
const CONTROLS_HEIGHT = 60;

type PreviewOverlayProps = {
  presentation: Presentation;
  currentSlideId: string | null;
  onClose: () => void;
};

function PreviewOverlay({
  presentation,
  currentSlideId,
  onClose,
}: PreviewOverlayProps) {
  useEscapeKey(onClose); // Escape закрывает предпросмотр

  // Размер окна: при его изменении компонент перерисуется, и scale пересчитается
  const { width: windowWidth, height: windowHeight } = useWindowSize();

  const slides = presentation.slides;

  // Позиция текущего слайда в списке. Если не нашли, показываем первый
  const foundIndex = slides.findIndex((slide) => slide.id === currentSlideId);
  const currentIndex = foundIndex === -1 ? 0 : foundIndex;

  // Если слайдов нет совсем, currentSlide будет undefined
  const currentSlide: Slide | undefined = slides[currentIndex];

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === slides.length - 1;

  // Во сколько раз увеличить слайд, чтобы он целиком поместился на экране
  const scale = Math.min(
    windowWidth / SLIDE_WIDTH, // соотношение ширины экрана к ширине слайда
    (windowHeight - CONTROLS_HEIGHT) / SLIDE_HEIGHT, // соотношение высоты экрана (минус панель кнопок внизу) к высоте слайда
  );

  function handlePrev(): void {}

  function handleNext(): void {}

  return (
    <div className={styles.overlay}>
      <div className={styles.slideArea}>
        {currentSlide ? (
          <div
            className={styles.frame}
            style={{
              width: SLIDE_WIDTH * scale,
              height: SLIDE_HEIGHT * scale,
            }}
          >
            <div
              className={styles.scaler}
              style={{ transform: `scale(${scale})` }}
            >
              <SlidePreview slide={currentSlide} />
            </div>
          </div>
        ) : (
          <p className={styles.empty}>Нет слайдов</p>
        )}
      </div>

      <div className={styles.controls}>
        <Button text="Назад" onClick={handlePrev} disabled={isFirst} />
        <span>
          {slides.length === 0 ? 0 : currentIndex + 1} / {slides.length}
        </span>
        <Button text="Далее" onClick={handleNext} disabled={isLast} />
        <Button
          text="Закрыть"
          onClick={onClose}
          className={styles.closeButton}
        />
      </div>
    </div>
  );
}

export { PreviewOverlay };
