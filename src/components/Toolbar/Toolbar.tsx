import { useEffect, useState, useCallback, useRef } from "react";
import { Toast } from "../Toast/Toast.js";
import { useAutoSaveContext } from "../../context/AutoSaveContext.js";
import type { SaveStatus } from "../../hooks/UseAutoSave/useAutoSave.js";
import { useSelector } from "react-redux";
import {
  getPresentation,
  getActiveSlideId,
} from "../../store/slices/selectors.js";
import { useHistoryUI } from "../../hooks/UseHistoryUI/useHistoryUI.js";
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
import { LogoutButton } from "../LogoutButton/LogoutButton.js";
import { TextInput } from "../TextInput/TextInput.js";
import styles from "./Toolbar.module.css";

const statusMessages: Record<SaveStatus, string> = {
  idle: "Не сохранено",
  saving: "Сохранение...",
  saved: "Сохранено",
  error: "Ошибка сохранения",
};

type ToastMessage = {
  message: string;
  type: "success" | "error" | "info";
};

function Toolbar() {
  const dispatch = useAppDispatch();

  const { status, triggerSave } = useAutoSaveContext();

  const current = useSelector(getPresentation);
  const selectedSlideId = useSelector(getActiveSlideId);

  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();

  const { inputRef, openFilePicker, handleFileChange } =
    useImageInsert(selectedSlideId);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const prevStatusRef = useRef(status); // запоминаем предыдущий статус

  const handleCloseToast = useCallback(() => {
    setToast(null); // чтобы таймер уведомления не запускался заново при каждом обновлении панели
  }, []);

  // Отслеживание результата сохранения
  useEffect(() => {
    if (prevStatusRef.current === "saving") {
      if (status === "saved") {
        setToast({
          message: "Презентация сохранена",
          type: "success",
        });
      }

      if (status === "error") {
        setToast({
          message: "Не удалось сохранить презентацию",
          type: "error",
        });
      }
    }

    if (status === "saving") {
      setToast(null);
    }

    prevStatusRef.current = status;
  }, [status]);

  const { exportToPdf, isExporting } = usePdfExport();

  if (!current) {
    return null;
  }

  const presentation = current;

  function handleNameChange(name: string): void {
    dispatch(updatePresentationName(name));
  }

  function handleAddSlide(): void {
    dispatch(addSlide({}));
  }
  // Презентация в формат JSON для скачивания
  function handleSave(): void {
    const json = savePresentation(presentation);
    downloadJson(`${presentation.name}.json`, json);
  }

  function handleExportPdf(): void {
    exportToPdf(presentation);
  }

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
      <Button text="Скачать JSON" onClick={handleSave} />
      <Button
        text={
          status === "error" ? "Повторить сохранение" : statusMessages[status]
        }
        onClick={triggerSave}
      />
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
      <LogoutButton />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
        />
      )}
    </div>
  );
}

export { Toolbar };
