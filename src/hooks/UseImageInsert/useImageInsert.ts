import { useCallback, useRef } from "react";
import type { ChangeEvent } from "react"; // работаем с событиями изменений
import { dispatch } from "../../editor.js";
import { addImageToSlide } from "../../functions/modifiers.js";

const IMAGE_X = 200;
const IMAGE_Y = 150;
const IMAGE_WIDTH = 300;
const IMAGE_HEIGHT = 200;

function useImageInsert(slideId: string | null) {
  // Ссылка на скрытый input, который лежит в разметке Toolbar
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Нажатие на кнопку «+ Изображение» открывает окно выбора файла
  const openFilePicker = useCallback((): void => {
    inputRef.current?.click();
  }, []);

  // Срабатывает, когда пользователь выбрал файл в окне
  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      const input = event.target; // элемент выбора файлов
      const file = input.files?.[0];

      // Сбрасываем значение, чтобы можно было выбрать тот же файл ещё раз
      input.value = "";

      // file.type.startsWith("image/") — проверка, что файл действительно картинка
      if (!file || !slideId || !file.type.startsWith("image/")) {
        return;
      }

      const reader = new FileReader(); // читает файл асинхронно
      reader.onload = () => {
        // Когда файл прочитан целиком, картинка попадает в модель
        dispatch(addImageToSlide, {
          slideId,
          imageUrl: reader.result as string,
          x: IMAGE_X,
          y: IMAGE_Y,
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
        });
      };
      reader.readAsDataURL(file); // кодирует картинку в Base64 (data URL)
    },
    [slideId],
  );

  return { inputRef, openFilePicker, handleFileChange };
}

export { useImageInsert };
