import { useEffect, useRef, useState } from "react";
import { dispatch } from "../../editor.js";
import { updateTextStyleInPresentation } from "../../functions/modifiers.js";
import type { TextStylePreview } from "../../functions/preview.js";
import type { TextObject } from "../../types/objects.js";
import styles from "./TextStylePanel.module.css";

const MIN_FONT_SIZE = 8;
const MAX_FONT_SIZE = 200;

const FONT_FAMILIES = [
  "Arial",
  "Roboto",
  "Times New Roman",
  "Georgia",
  "Verdana",
  "Courier New",
  "Comic Sans MS",
  "Trebuchet MS",
  "Montserrat",
  "Open Sans",
  "Inter",
  "Lato",
  "Raleway",
  "Lora",
  "Manrope",
  "Roboto Mono",
  "Impact",
];

type TextStylePanelProps = {
  slideId: string;
  object: TextObject;
  onPreview: (preview: TextStylePreview | null) => void; // показать временный стиль на слайде (null - убрать)
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// <input type="color"> понимает только цвет вида #rrggbb
function toHexColor(color: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#000000";
}

function TextStylePanel({ slideId, object, onPreview }: TextStylePanelProps) {
  const [fontFamily, setFontFamily] = useState(object.fontFamily); // useState хранит текущие значения полей панели, чтобы не дергался глобальный стейт редактора на изменение каждого символа
  const [fontSizeText, setFontSizeText] = useState(String(object.fontSize)); // строка, потому что пользователь может печатать число по цифре
  const [fontColor, setFontColor] = useState(toHexColor(object.fontColor));

  const colorInputRef = useRef<HTMLInputElement | null>(null); // нужен, чтобы получить прямой доступ к DOM-элементу выбора цвета

  // При выделении другого объекта или изменении его стиля панель показывает его текущие свойства
  useEffect(() => {
    setFontFamily(object.fontFamily);
    setFontSizeText(String(object.fontSize));
    setFontColor(toHexColor(object.fontColor));
  }, [object.id, object.fontFamily, object.fontSize, object.fontColor]);

  // Если выделили другой объект или панель исчезла, временный цвет больше не нужен
  useEffect(() => {
    return () => {
      onPreview(null);
    };
  }, [object.id, onPreview]);

  // Записывает новый стиль в модель. Если ничего не изменилось, модель не трогаем
  function applyStyle(
    fontFamily: string,
    fontSize: number,
    fontColor: string,
  ): void {
    if (
      fontFamily === object.fontFamily &&
      fontSize === object.fontSize &&
      fontColor === object.fontColor
    ) {
      return;
    }
    dispatch(updateTextStyleInPresentation, {
      slideId,
      objectId: object.id,
      fontFamily,
      fontSize,
      fontColor,
    });
  }

  // Шрифт: один выбор в списке - одно действие - один dispatch
  function handleFontFamilyChange(newFontFamily: string): void {
    setFontFamily(newFontFamily);
    applyStyle(newFontFamily, object.fontSize, object.fontColor);
  }

  function handleFontSizeChange(text: string): void {
    setFontSizeText(text);
    const size = Number(text); // переводит строку в число
    if (
      text !== "" &&
      Number.isInteger(size) &&
      size >= MIN_FONT_SIZE &&
      size <= MAX_FONT_SIZE
    ) {
      applyStyle(object.fontFamily, size, object.fontColor);
    }
  }

  // Когда поле размера потеряло фокус после пустого или нечислового ввода, возвращаем в него реальное значение
  function handleFontSizeBlur(): void {
    setFontSizeText(String(object.fontSize));
  }

  // Кнопки + и -
  function handleFontSizeStep(step: number): void {
    const size = clamp(object.fontSize + step, MIN_FONT_SIZE, MAX_FONT_SIZE);
    applyStyle(object.fontFamily, size, object.fontColor);
  }

  // Пока пользователь двигает указатель в палитре, только показываем цвет на слайде (preview)
  function handleColorInput(newColor: string): void {
    setFontColor(newColor);
    onPreview({
      objectId: object.id,
      fontFamily: object.fontFamily,
      fontSize: object.fontSize,
      fontColor: newColor,
    });
  }

  // Записываем цвет в модель один раз, когда выбор в палитре закончен
  useEffect(() => {
    const input = colorInputRef.current;
    if (!input) {
      return;
    }

    // event.target - это поле-палитра, на котором произошло событие, event.target.value - выбранный цвет
    function handleColorCommit(event: Event): void {
      const chosenColor = (event.target as HTMLInputElement).value;
      onPreview(null);
      applyStyle(object.fontFamily, object.fontSize, chosenColor);
    }

    input.addEventListener("change", handleColorCommit);
    return () => {
      input.removeEventListener("change", handleColorCommit);
    };
  });

  // Список шрифтов: если у объекта шрифт не из списка, добавляем его, чтобы он не пропал
  const fontOptions = FONT_FAMILIES.includes(fontFamily)
    ? FONT_FAMILIES
    : [fontFamily, ...FONT_FAMILIES];

  return (
    <div className={styles.panel}>
      <div className={styles.title}>Текст</div>

      <label className={styles.row}>
        <span>Шрифт</span>
        <select
          className={styles.select}
          value={fontFamily}
          onChange={(event) => handleFontFamilyChange(event.target.value)}
        >
          {fontOptions.map((name) => (
            <option key={name} value={name} style={{ fontFamily: name }}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.row}>
        <span>Размер</span>
        <div className={styles.sizeControl}>
          <button
            type="button"
            className={styles.stepButton}
            aria-label="Уменьшить размер"
            onClick={() => handleFontSizeStep(-1)}
            disabled={object.fontSize <= MIN_FONT_SIZE}
          >
            −
          </button>
          <input
            className={styles.sizeInput}
            type="number"
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            value={fontSizeText}
            onChange={(event) => handleFontSizeChange(event.target.value)}
            onBlur={handleFontSizeBlur}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur(); // Enter завершает ввод
              }
            }}
          />
          <button
            type="button"
            className={styles.stepButton}
            aria-label="Увеличить размер"
            onClick={() => handleFontSizeStep(1)}
            disabled={object.fontSize >= MAX_FONT_SIZE}
          >
            +
          </button>
        </div>
      </div>

      <label className={styles.row}>
        <span>Цвет</span>
        <input
          ref={colorInputRef}
          className={styles.colorInput}
          type="color"
          value={fontColor}
          onChange={(event) => handleColorInput(event.target.value)}
        />
      </label>
    </div>
  );
}

export { TextStylePanel };
