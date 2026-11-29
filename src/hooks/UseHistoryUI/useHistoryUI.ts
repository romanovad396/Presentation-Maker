import { useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useAppDispatch } from "../../store/hooks.js";
import { undo, redo } from "../../store/slices/presentationSlice.js";
import {
  getCanUndo,
  getCanRedo,
  getIsPreviewMode,
} from "../../store/slices/selectors.js";

type HistoryUI = {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

function useHistoryUI(): HistoryUI {
  const dispatch = useAppDispatch();

  // подписываемся на store и перерисовываем компонент только когда флаг реально поменялся
  const canUndo = useSelector(getCanUndo);
  const canRedo = useSelector(getCanRedo);
  const isPreviewMode = useSelector(getIsPreviewMode);

  const onUndo = useCallback(() => {
    dispatch(undo());
  }, [dispatch]);

  const onRedo = useCallback(() => {
    dispatch(redo());
  }, [dispatch]);

  // Горячие клавиши отменить и повторить
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }

      if (isPreviewMode) {
        return;
      }

      // В полях ввода Ctrl+ z должен отменять набранный текст, а не действия на слайде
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

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onUndo, onRedo, isPreviewMode]);

  return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };
