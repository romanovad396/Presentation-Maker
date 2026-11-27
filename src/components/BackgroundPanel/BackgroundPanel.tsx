import { useEffect, useRef, useState } from "react";
import { dispatch } from "../../editor.js";
import {
  changeSlideBackgroundColor,
  changeSlideBackgroundGradient,
  resetSlideBackground,
} from "../../functions/modifiers.js";
import { useBackgroundImage } from "../../hooks/UseBackgroundImage/useBackgroundImage.js";
import type { Slide, Background } from "../../types/slide.js";
import { Button } from "../Button/Button.js";
import styles from "./BackgroundPanel.module.css";

type BackgroundPanelProps = {
  slide: Slide;
  onPreview: (background: Background | null) => void; // показать временный фон на слайде
};

// <input type="color"> понимает только цвет вида #rrggbb
function toHexColor(color: string | undefined, fallback: string): string {
  return color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback;
}

function BackgroundPanel({ slide, onPreview }: BackgroundPanelProps) {
  const background = slide.background;

  // Открыта панель фона или свёрнута (по умолчанию свёрнута)
  const [isOpen, setIsOpen] = useState(false);

  // Если текущий фон слайда - это сплошной цвет, берем его, иначе ставим белый
  const savedColor =
    background.type === "color"
      ? toHexColor(background.color, "#ffffff")
      : "#ffffff";
  const [color, setColor] = useState(savedColor); // setColor -  хранит текущий цвет в памяти палитры
  const colorInputRef = useRef<HTMLInputElement | null>(null);

  // Если на слайде уже есть градиент, мы достаем из него первый цвет, второй цвет и угол наклона
  const savedGradient = background.type === "gradient" ? background : null;

  const [firstColor, setFirstColor] = useState(
    toHexColor(savedGradient?.colors[0], "#ffffff"),
  );
  const [secondColor, setSecondColor] = useState(
    toHexColor(savedGradient?.colors[1], "#4285f4"),
  );
  const [angleText, setAngleText] = useState(
    String(savedGradient?.angle ?? 90),
  ); // строка, потому что число печатают цифра за цифрой

  // Фоновое изображение
  const { inputRef, openFilePicker, handleFileChange } = useBackgroundImage(
    slide.id,
  );

  // Если фон в модели изменился, палитра показывает актуальный цвет
  useEffect(() => {
    setColor(savedColor);
  }, [savedColor]);

  // Когда панель исчезает (выделили объект, сменили слайд), временный цвет больше не нужен
  useEffect(() => {
    return () => {
      onPreview(null);
    };
  }, [onPreview]);

  // Кнопка «Цвет фона»  открывает палитру рядом
  function openColorPicker(): void {
    colorInputRef.current?.click();
  }

  // Пока пользователь меняет палитру, только показываем цвет на слайде
  function handleColorInput(newColor: string): void {
    setColor(newColor);
    onPreview({ type: "color", color: newColor });
  }

  // А записываем цвет в модель один раз, когда выбор в палитре закончен
  // handleColorCommit - срабатывает, когда пользователь закрыл палитру и  выбрал цвет
  useEffect(() => {
    const input = colorInputRef.current;
    if (!input) {
      return;
    }

    function handleColorCommit(event: Event): void {
      const chosenColor = (event.target as HTMLInputElement).value;
      onPreview(null);
      if (background.type === "color" && background.color === chosenColor) {
        return; // ничего не изменилось, если выбрали то же самое
      }
      dispatch(changeSlideBackgroundColor, {
        slideId: slide.id,
        color: chosenColor,
      });
    }

    input.addEventListener("change", handleColorCommit);
    return () => {
      input.removeEventListener("change", handleColorCommit);
    };
  });

  // Градиент
  function handleApplyGradient(): void {
    const angle = Math.min(Math.max(Number(angleText) || 0, 0), 360); // угол 0-360
    dispatch(changeSlideBackgroundGradient, {
      slideId: slide.id,
      colors: [firstColor, secondColor],
      angle,
    });
  }

  // Сброс фона
  function handleReset(): void {
    dispatch(resetSlideBackground, { slideId: slide.id });
  }

  return (
    <div className={styles.panel}>
      <button
        type="button"
        className={styles.header}
        onClick={() => setIsOpen(!isOpen)} // при нажатии на кнопку, меняется true, faulse меню
      >
        <span>Фон слайда</span>
        <span>{isOpen ? "▾" : "▸"}</span>
      </button>

      {isOpen && (
        <>
          <div className={styles.colorButton}>
            <Button text="Цвет фона" onClick={openColorPicker} />
            <input
              ref={colorInputRef}
              className={styles.hiddenColorInput}
              type="color"
              value={color}
              tabIndex={-1} // убирает этот элемент из последовательности переключения клавишей Tab на клавиатуре
              onChange={(event) => handleColorInput(event.target.value)} // живой предпросмотр
            />
          </div>

          <div className={styles.buttons}>
            <Button
              text="Добавить фоновое изображение"
              onClick={openFilePicker}
            />
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          </div>

          <div className={styles.group}>
            <div className={styles.subtitle}>Градиент</div>

            <label className={styles.row}>
              <span>Цвет 1</span>
              <input
                className={styles.colorInput}
                type="color"
                value={firstColor}
                onChange={(event) => setFirstColor(event.target.value)}
              />
            </label>

            <label className={styles.row}>
              <span>Цвет 2</span>
              <input
                className={styles.colorInput}
                type="color"
                value={secondColor}
                onChange={(event) => setSecondColor(event.target.value)}
              />
            </label>

            <label className={styles.row}>
              <span>Угол, °</span>
              <input
                className={styles.angleInput}
                type="number"
                min={0}
                max={360}
                value={angleText}
                onChange={(event) => setAngleText(event.target.value)}
              />
            </label>

            <div className={styles.buttons}>
              <Button text="Применить градиент" onClick={handleApplyGradient} />
            </div>
          </div>

          <div className={styles.buttons}>
            <Button
              text="Убрать фон"
              onClick={handleReset}
              disabled={background.type === "none"}
            />
          </div>
        </>
      )}
    </div>
  );
}

export { BackgroundPanel };
