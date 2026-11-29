import type { Presentation } from "../../types/presentation.js";
import { useAppDispatch } from "../../store/hooks.js";
import {
  addSlide,
  updatePresentationName,
  setPreviewMode,
} from "../../store/slices/presentationSlice.js";
import { savePresentation } from "../../functions/presentation.js";
import { downloadJson } from "../../files.js";
import { usePdfExport } from "../../hooks/UsePdfExport/usePdfExport.js";
import { useImageInsert } from "../../hooks/UseImageInsert/useImageInsert.js";
import { Button } from "../Button/Button.js";
import { TextInput } from "../TextInput/TextInput.js";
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
  const dispatch = useAppDispatch();

  const { inputRef, openFilePicker, handleFileChange } =
    useImageInsert(selectedSlideId);
  const { exportToPdf, isExporting } = usePdfExport();

  function handleNameChange(name: string): void {
    dispatch(updatePresentationName(name));
  }

  function handleAddSlide(): void {
    dispatch(addSlide({}));
  }
  // Презентация превращается в текстовый файл формата JSON для скачивания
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
    dispatch(setPreviewMode(true));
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
