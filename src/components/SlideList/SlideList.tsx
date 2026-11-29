//Список всех слайдов с миниатюрами-превью
import type { Presentation } from "../../types/presentation.js";
import { useAppDispatch } from "../../store/hooks.js";
import {
  removeSlides,
  setActiveSlide,
} from "../../store/slices/presentationSlice.js";
import { SlidePreview } from "../SlidePreview/SlidePreview.js";
import styles from "./SlideList.module.css";

type SlideListProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
};

function SlideList({ presentation, selectedSlideId }: SlideListProps) {
  const dispatch = useAppDispatch();

  function handleSelect(slideId: string): void {
    dispatch(setActiveSlide(slideId));
  }

  function handleDelete(slideId: string): void {
    // Появляется стандартное системное окошко подтверждения от браузера
    if (!window.confirm("Удалить слайд?")) {
      return;
    }
    dispatch(removeSlides({ slideIds: [slideId] }));
  }

  return (
    <div className={styles.list}>
      {presentation.slides.map((slide) => {
        const isSelected = slide.id === selectedSlideId;

        return (
          <div
            key={slide.id}
            className={
              isSelected ? `${styles.item} ${styles.active}` : styles.item // Для выбранного слайда ставим два класса (item и active), для остальных один
            }
            onClick={() => handleSelect(slide.id)}
            onContextMenu={(event) => {
              event.preventDefault(); // отменяет стандартное меню браузера, чтобы вместо него сработал handleDelete
              handleDelete(slide.id);
            }}
          >
            <div className={styles.thumbnail}>
              <div className={styles.scaler}>
                <SlidePreview slide={slide} />
              </div>
            </div>
            <div className={styles.name}>{slide.name}</div>
          </div>
        );
      })}
    </div>
  );
}

export { SlideList };
