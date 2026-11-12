import { useEffect, useState } from "react";

type WindowSize = {
  width: number;
  height: number;
};

function useWindowSize(): WindowSize {
  // useState хранит размер: при каждом изменении компонент перерисуется с новыми числами
  const [size, setSize] = useState<WindowSize>({
    // стартовые значения: берет текущие размеры окна напрямую из глобального объекта браузера
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize(): void {
      setSize({ width: window.innerWidth, height: window.innerHeight });
      // заставит React обновить состояние и перерисовать компонент с актуальными числами
    }

    window.addEventListener("resize", handleResize); // Событие resize приходит у window

    // Когда компонент исчезает, перестаём слушать
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return size;
}

export { useWindowSize };
