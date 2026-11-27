// вся логика выделения объектов на слайде
import { useCallback, useEffect, useState } from "react";

type UseSelectionResult = {
  selectedObjectIds: string[];
  selectObject: (objectId: string, shiftKey: boolean) => void; // обычный клик и Shift + клик по объекту
  clearSelection: () => void;
};

// Хранит, какие объекты слайда выделены
function useSelection(selectedSlideId: string | null): UseSelectionResult {
  const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);

  // При переходе на другой слайд снимаем прежнее выделение
  useEffect(() => {
    setSelectedObjectIds([]);
  }, [selectedSlideId]);

  // Обрабатывает обычный клик и Shift + клик по объекту
  const selectObject = useCallback(
    (objectId: string, shiftKey: boolean): void => {
      setSelectedObjectIds((currentIds) => {
        if (!shiftKey) {
          return [objectId];
        }
        if (currentIds.includes(objectId)) {
          return currentIds.filter((id) => id !== objectId); // если Shift нажат и объект уже выделен, убираем его из списка выделенных при повторном нажатии
        }
        return [...currentIds, objectId];
      });
    },
    [],
  );

  // Снимает выделение при клике по пустому месту слайда
  const clearSelection = useCallback((): void => {
    setSelectedObjectIds([]);
  }, []);

  return { selectedObjectIds, selectObject, clearSelection };
}

export { useSelection };
