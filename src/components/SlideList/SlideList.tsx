//Список всех слайдов с миниатюрами-превью. При клике на слайд делает его активным. При правом клике - предлагает удалить слайд
import type { Presentation } from "../../types/presentation.js";
import { dispatch, setSelectedSlideId } from "../../editor.js";
import { removeSlides } from "../../functions/slide.js";
import { SlidePreview } from "../SlidePreview/SlidePreview.js";
import styles from "./SlideList.module.css";

type SlideListProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
};

function SlideList({ presentation, selectedSlideId }: SlideListProps) {
  function handleSelect(slideId: string): void {
    setSelectedSlideId(slideId);
  }

  function handleDelete(slideId: string): void {
    // Появляется стандартное системное окошко подтверждения от браузера
    if (!window.confirm("Удалить слайд?")) {
      return;
    }
    dispatch(removeSlides, [slideId]);
  }

  return (
    <div className={styles.list}>
      {presentation.slides.map((slide) => {
        const isSelected = slide.id === selectedSlideId;

        return (
          <div
            key={slide.id} // обязательный атрибут в React для списков, чтобы виртуальный DOM понимал, какой именно слайд изменился
            className={
              isSelected ? `${styles.item} ${styles.active}` : styles.item // Для выбранного слайда ставим два класса (item и active), для остальных один
            }
            onClick={() => handleSelect(slide.id)} // только когда кликнули, делаем слайд активным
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
