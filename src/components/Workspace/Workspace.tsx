import type { Presentation } from "../../types/presentation.js";
import { SlidePreview } from "../SlidePreview/SlidePreview.js";
import { SlideProperties } from "../SlideProperties/SlideProperties.js";
import styles from "./Workspace.module.css";

type WorkspaceProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
};

function Workspace({ presentation, selectedSlideId }: WorkspaceProps) {
  const selectedSlide = presentation.slides.find(
    (slide) => slide.id === selectedSlideId,
  );

  // Если слайдов нет, показываем подсказку
  if (!selectedSlide) {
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
        <div className={styles.slideWrapper}>
          <SlidePreview slide={selectedSlide} />
        </div>
      </div>
      <SlideProperties slide={selectedSlide} />
    </div>
  );
}

export { Workspace };
