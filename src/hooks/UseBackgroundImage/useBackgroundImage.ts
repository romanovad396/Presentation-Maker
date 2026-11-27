import { useCallback, useRef } from "react";
import type { ChangeEvent } from "react";
import { dispatch } from "../../editor.js";
import { changeSlideBackgroundImage } from "../../functions/modifiers.js";

function useBackgroundImage(slideId: string) {
  // Ссылка на скрытый input из разметки панели фона
  const inputRef = useRef<HTMLInputElement | null>(null);

  // По кнопке Добавить фоновое изображение открывается окно выбора файла
  const openFilePicker = useCallback((): void => {
    inputRef.current?.click();
  }, []);

  // Срабатывает, когда пользователь выбрал файл в окне
  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      const input = event.target;
      const file = input.files?.[0];

      // Сбрасываем значение, чтобы можно было выбрать тот же файл ещё раз
      input.value = "";

      // Не картинка - ничего не делаем
      if (!file || !file.type.startsWith("image/")) {
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        // Когда файл прочитан целиком, картинка попадает в модель
        dispatch(changeSlideBackgroundImage, {
          slideId,
          imageUrl: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    },
    [slideId],
  );

  return { inputRef, openFilePicker, handleFileChange };
}

export { useBackgroundImage };
