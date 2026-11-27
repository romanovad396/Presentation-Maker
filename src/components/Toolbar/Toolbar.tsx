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
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
import { downloadJson } from "../../files.js";
import { useImageInsert } from "../../hooks/UseImageInsert/useImageInsert.js";
import { usePdfExport } from "../../hooks/UsePdfExport/usePdfExport.js";
import styles from "./Toolbar.module.css";

type ToolbarProps = {
  presentation: Presentation;
  selectedSlideId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

function Toolbar({
  presentation,
  selectedSlideId,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: ToolbarProps) {
  const { inputRef, openFilePicker, handleFileChange } =
    useImageInsert(selectedSlideId);

  const { exportToPdf, isExporting } = usePdfExport();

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

  // Презентация превращается в текстовый файл формата JSON, после чего браузер скачивает этот файл на компьютер
  function handleSave(): void {
    const json = savePresentation(presentation);
    downloadJson(`${presentation.name}.json`, json);
  }

  // Запускает экспорт всех слайдов в PDF
  function handleExportPdf(): void {
    exportToPdf(presentation);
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
      <Button text="↩ Отменить" onClick={onUndo} disabled={!canUndo} />
      <Button text="↪ Повторить" onClick={onRedo} disabled={!canRedo} />
      <Button text="+ Слайд" onClick={handleAddSlide} />
      <Button text="+ Изображение" onClick={openFilePicker} />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <Button text="Сохранить" onClick={handleSave} />
      <Button
        text="Экспорт PDF"
        onClick={handleExportPdf}
        disabled={isExporting}
      />
      <Button
        text="Предпросмотр"
        onClick={handleStartPreview}
        className={styles.presentButton}
      />
    </div>
  );
}

export { Toolbar };
