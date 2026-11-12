import { useEffect } from "react";

// Вызывает onEscape, когда пользователь нажимает клавишу Escape
function useEscapeKey(onEscape: () => void): void {
  useEffect(() => {
    // аргумент event содержит всю информацию о нажатии (какая клавиша и т.д)
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onEscape();
      }
    }

    document.addEventListener("keydown", handleKeyDown); // Начинаем слушать клавиатуру

    // Когда компонент исчезает (или onEscape изменился), перестаём слушать
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onEscape]);
}

export { useEscapeKey };
