// логика удаления объектов со слайда по Delete или Beckspace
import { useEffect } from "react";
import { dispatch } from "../../editor.js";
import { removeObjectsFromPresentation } from "../../functions/modifiers.js";
import type { Slide } from "../../types/slide.js";

type UseDeleteKeyParams = {
  slide: Slide | null; // активный слайд
  selectedObjectIds: string[]; // выделенные объекты, к-ые удаляем
  onDeleted: () => void; // коллбэк - что сделать после удаления (снять выделение)
};

// Удаляет выделенные объекты по клавишам Delete и Backspace
function useDeleteKey({
  slide,
  selectedObjectIds,
  onDeleted,
}: UseDeleteKeyParams): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (
        (event.key !== "Delete" && event.key !== "Backspace") ||
        selectedObjectIds.length === 0 ||
        !slide
      ) {
        return;
      }

      // Если пользователь печатает в поле ввода (например, название презентации),
      // Backspace должен стирать буквы, а не удалять объекты со слайда
      const target = event.target as HTMLElement; // В объекте события (event) свойство target указывает на исходный DOM-узел, на котором непосредственно произошло действие
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable // true, если пользователь может прямо сейчас редактировать текст внутри этого элемента
      ) {
        return;
      }

      // Предотвращаем выделение текста
      event.preventDefault();

      // Удаляем все выделенные объекты одним dispatch
      dispatch(removeObjectsFromPresentation, {
        slideId: slide.id,
        objectIds: selectedObjectIds,
      });

      onDeleted();
    }

    // Начинаем отслеживать нажатия клавиш
    document.addEventListener("keydown", handleKeyDown);

    // Удаляем обработчик, когда эффект больше не нужен
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [slide, selectedObjectIds, onDeleted]);
}

export { useDeleteKey };
