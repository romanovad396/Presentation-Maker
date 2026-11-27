import { useState, useEffect, useCallback } from "react";
import {
  undo,
  redo,
  getCanUndo,
  getCanRedo,
  getPreviewMode,
} from "../../editor.js";

type HistoryUI = {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

// Хук связывает историю из editor.ts с интерфейсом
function useHistoryUI(): HistoryUI {
  const [canUndo, setCanUndo] = useState(getCanUndo());
  const [canRedo, setCanRedo] = useState(getCanRedo());

  // Приложение перерисовывается после каждого dispatch/undo/redo,
  // поэтому после каждой перерисовки спрашиваем у editor.ts, что сейчас в стеках
  useEffect(() => {
    setCanUndo(getCanUndo());
    setCanRedo(getCanRedo());
  });

  const onUndo = useCallback(() => {
    undo();
  }, []);

  const onRedo = useCallback(() => {
    redo();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      // Нужна именно Ctrl (на Mac - Cmd)
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }

      // В режиме предпросмотра слайд редактировать нельзя
      if (getPreviewMode()) {
        return;
      }

      // В полях ввода Ctrl+Z должен отменять набранный текст
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      ) {
        return;
      }

      // event.code - это физическая клавиша, поэтому работает и в русской раскладке
      if (event.code === "KeyZ") {
        event.preventDefault();
        onUndo();
      } else if (event.code === "KeyY") {
        event.preventDefault();
        onRedo();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    // Когда компонент исчезает, перестаём слушать клавиатуру
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onUndo, onRedo]);

  return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };
