import { useEffect, useRef, useCallback, useState } from "react";
import { savePresentation } from "../../services/presentations.js";
import type { Presentation } from "../../types/presentation.js";

type SaveStatus = "idle" | "saving" | "saved" | "error";

function useAutoSave(presentation: Presentation, recordId?: string) {
  const [status, setStatus] = useState<SaveStatus>(recordId ? "saved" : "idle");

  const timerRef = useRef<number | null>(null);

  // Последняя успешно сохранённая версия презентации
  const prevPresentationRef = useRef<string>(
    recordId ? JSON.stringify(presentation) : "",
  );

  // ID записи в PocketBase
  const recordIdRef = useRef<string | undefined>(recordId);

  // Текущий запрос на сохранение
  const savingRef = useRef<Promise<void> | null>(null);

  // Номер последнего запланированного сохранения
  const versionRef = useRef(0);

  const scheduleSave = useCallback(
    (delay: number) => {
      const current = JSON.stringify(presentation);
      const version = ++versionRef.current;

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      // Проверяем наличие несохранённых изменений
      if (current === prevPresentationRef.current && !savingRef.current) {
        setStatus("saved");
        return;
      }

      setStatus("saving");

      timerRef.current = window.setTimeout(async () => {
        // предыдущее сохранение ещё выполняется
        if (savingRef.current) {
          await savingRef.current;
        }

        if (version !== versionRef.current) {
          return;
        }

        if (current === prevPresentationRef.current) {
          setStatus("saved");
          return;
        }

        async function save(): Promise<void> {
          try {
            const saved = await savePresentation(
              presentation,
              recordIdRef.current,
            );

            // Запоминаем ID, полученный от сервера
            recordIdRef.current = saved.id;
            prevPresentationRef.current = current;

            if (version === versionRef.current) {
              setStatus("saved");
            }
          } catch {
            if (version === versionRef.current) {
              setStatus("error");
            }
          }
        }

        savingRef.current = save();
        await savingRef.current;
        savingRef.current = null;
      }, delay);
    },
    [presentation],
  );

  // Автоматическое сохранение через 2 секунды
  useEffect(() => {
    scheduleSave(2000);

    return () => {
      versionRef.current++;

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [scheduleSave]);

  // Ручное сохранение через 500 миллисекунд
  const triggerSave = useCallback(() => {
    scheduleSave(500);
  }, [scheduleSave]);

  return { status, triggerSave };
}

export { useAutoSave };
export type { SaveStatus };
