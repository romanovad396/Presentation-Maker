import type { Slide } from "../../types/slide.js";
import { dispatch } from "../../editor.js";
import {
  changeSlideBackgroundColor,
  addTextToSlide,
} from "../../functions/modifiers.js";
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
import type { TextStylePreview } from "../../functions/preview.js";
import { TextStylePanel } from "../TextStylePanel/TextStylePanel.js";
import styles from "./SlideProperties.module.css";

type SlidePropertiesProps = {
  slide: Slide;
  selectedObjectIds: string[];
  onTextStylePreview: (preview: TextStylePreview | null) => void; // показать временный стиль текста на слайде
};

function SlideProperties({
  slide,
  selectedObjectIds,
  onTextStylePreview,
}: SlidePropertiesProps) {
  // Панель текста показываем, только когда выделен ровно один объект и это текст
  // Если выделена картинка (или несколько объектов), панель текста скрыта
  const selectedObjects = slide.objects.filter((object) =>
    selectedObjectIds.includes(object.id),
  );
  const selectedObject =
    selectedObjects.length === 1 ? selectedObjects[0] : null;

  const backgroundColor =
    slide.background.type === "color" ? slide.background.color : "#ffffff"; // если тип  фона слайда не цвет, то по умолчанию выставляет белый цвет

  function handleColorChange(color: string): void {
    dispatch(changeSlideBackgroundColor, { slideId: slide.id, color });
  }

  function handleAddText(): void {
    dispatch(addTextToSlide, {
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
    });
  }

  return (
    <div className={styles.panel}>
      {selectedObject && selectedObject.type === "text" && (
        <TextStylePanel
          slideId={slide.id}
          object={selectedObject}
          onPreview={onTextStylePreview}
        />
      )}
      <div className={styles.title}>Свойства слайда</div>

      <div className={styles.row}>
        <span>Цвет фона</span>
        <TextInput
          type="color"
          value={backgroundColor}
          onChange={handleColorChange}
        />
      </div>

      <Button text="+ Текст" onClick={handleAddText} />
    </div>
  );
}

export { SlideProperties };
