// хук, через который компоненты смогут получать данные автосохранения
import { createContext, useContext } from "react";
import type { SaveStatus } from "../hooks/UseAutoSave/useAutoSave.js";

type AutoSaveContextValue = {
  status: SaveStatus; // статус сохранения
  triggerSave: () => void; // функция ручного сохранения.
};

const AutoSaveContext = createContext<AutoSaveContextValue | null>(null);

// Получение данных автосохранения из контекста
function useAutoSaveContext(): AutoSaveContextValue {
  const context = useContext(AutoSaveContext);

  if (!context) {
    throw new Error("Контекст автосохранения недоступен");
  }

  return context;
}

export { AutoSaveContext, useAutoSaveContext };
