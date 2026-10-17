import type { Presentation } from "../../types/presentation.js";
import {
  dispatch,
  getState,
  setSelectedSlideId,
  setPreviewMode,
} from "../../editor.js";
import {
  updatePresentationName,
  savePresentation,
} from "../../functions/presentation.js";
import { addSlide } from "../../functions/slide.js";
import { addImageToSlide } from "../../functions/modifiers.js";
import { pickImage, downloadJson } from "../../files.js";
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
import styles from "./Toolbar.module.css";

type ToolbarProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
};

function Toolbar({ presentation, selectedSlideId }: ToolbarProps) {
  function handleNameChange(name: string): void {
    dispatch(updatePresentationName, name);
  }

  function handleAddSlide(): void {
    dispatch(addSlide);

    // Берём свежее состояние: в пропсе presentation нового слайда ещё нет
    const updated = getState();
    if (!updated) {
      return;
    }

    // addSlide кладёт новый слайд в конец, значит он последний и становится активным
    const newSlide = updated.slides[updated.slides.length - 1];
    setSelectedSlideId(newSlide.id);
  }
  // проверяет, выбран ли вообще какой-нибудь слайд
  function handleAddImage(): void {
    const slideId = selectedSlideId;
    if (!slideId) {
      return;
    }
    // открывается системное окно компьютера, где юзер выбирает картинку
    pickImage((imageUrl) => {
      dispatch(addImageToSlide, {
        slideId,
        imageUrl,
        x: 100,
        y: 100,
        width: 300,
        height: 200,
      });
    });
  }
  // Презентация превращается в текстовый файл формата JSON, после чего браузер скачивает этот файл на компьютер
  function handleSave(): void {
    const json = savePresentation(presentation);
    downloadJson(`${presentation.name}.json`, json);
  }

  // Включает полноэкранный режим
  function handleStartPreview(): void {
    setPreviewMode(true);
  }
  return (
    <div className={styles.toolbar}>
      <TextInput
        value={presentation.name}
        placeholder="Название презентации"
        onChange={handleNameChange}
        className={styles.nameInput}
      />
      <Button text="+ Слайд" onClick={handleAddSlide} />
      <Button text="+ Изображение" onClick={handleAddImage} />
      <Button text="Сохранить" onClick={handleSave} />
      <Button
        text="Предпросмотр"
        onClick={handleStartPreview}
        className={styles.presentButton}
      />
    </div>
  );
}

export { Toolbar };
