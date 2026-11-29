import type { TextStylePreview } from "../../functions/preview.js";
import type { Slide, Background } from "../../types/slide.js";
import { BackgroundPanel } from "../BackgroundPanel/BackgroundPanel.js";
import { changeSlideBackgroundColor } from "../../functions/modifiers.js";
import { useAppDispatch } from "../../store/hooks.js";
import { addTextObject } from "../../store/slices/presentationSlice.js";
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
import { TextStylePanel } from "../TextStylePanel/TextStylePanel.js";
import styles from "./SlideProperties.module.css";

type SlidePropertiesProps = {
  slide: Slide;
  selectedObjectIds: string[];
  onTextStylePreview: (preview: TextStylePreview | null) => void; // показать временный стиль текста на слайде
  onBackgroundPreview: (background: Background | null) => void; // показать временный фон на слайде
};

function SlideProperties({
  slide,
  selectedObjectIds,
  onTextStylePreview,
  onBackgroundPreview,
}: SlidePropertiesProps) {
  const dispatch = useAppDispatch();

  // Панель текста показываем, только когда выделен ровно один объект и это текст
  const selectedObjects = slide.objects.filter((object) =>
    selectedObjectIds.includes(object.id),
  );
  const selectedObject =
    selectedObjects.length === 1 ? selectedObjects[0] : null;

  function handleAddText(): void {
    dispatch(
      addTextObject({
        slideId: slide.id,
        type: "text",
        content: "Новый текст",
        x: 50,
        y: 50,
        width: 300,
        height: 40,
        fontFamily: "Arial",
        fontSize: 24,
        fontColor: "#000000",
      }),
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.title}>Свойства слайда</div>

      {selectedObject && selectedObject.type === "text" && (
        <TextStylePanel
          slideId={slide.id}
          object={selectedObject}
          onPreview={onTextStylePreview}
        />
      )}
      {selectedObjectIds.length === 0 && (
        <BackgroundPanel
          key={slide.id}
          slide={slide}
          onPreview={onBackgroundPreview}
        />
      )}

      <Button text="+ Текст" onClick={handleAddText} />
    </div>
  );
}

export { SlideProperties };
