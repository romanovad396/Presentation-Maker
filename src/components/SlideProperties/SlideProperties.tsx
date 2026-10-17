import type { Slide } from "../../types/slide.js";
import { dispatch } from "../../editor.js";
import {
  changeSlideBackgroundColor,
  addTextToSlide,
} from "../../functions/modifiers.js";
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
import styles from "./SlideProperties.module.css";

type SlidePropertiesProps = {
  slide: Slide;
};

function SlideProperties({ slide }: SlidePropertiesProps) {
  // Поле-палитра понимает только цвет вида #rrggbb, для остальных фонов показываем белый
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
