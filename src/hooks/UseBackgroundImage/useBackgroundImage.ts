import { useCallback, useRef } from "react";
import type { ChangeEvent } from "react";
import { useAppDispatch } from "../../store/hooks.js";
import { setSlideBackgroundImage } from "../../store/slices/presentationSlice.js";

function useBackgroundImage(slideId: string) {
  const dispatch = useAppDispatch();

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

      input.value = "";

      // Не картинка - ничего не делаем
      if (!file || !file.type.startsWith("image/")) {
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        // Когда файл прочитан целиком, картинка попадает в модель
        dispatch(
          setSlideBackgroundImage({
            slideId,
            imageUrl: reader.result as string,
          }),
        );
      };
      reader.readAsDataURL(file);
    },
    [slideId, dispatch],
  );

  return { inputRef, openFilePicker, handleFileChange };
}

export { useBackgroundImage };
