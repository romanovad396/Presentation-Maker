import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { App } from "../../components/App.js";
import { createPresentation } from "../../functions/presentation.js";
import { getPresentation } from "../../services/presentations.js";
import { useAppDispatch } from "../../store/hooks.js";
import {
  clearPresentation,
  setPresentation,
} from "../../store/slices/presentationSlice.js";
import { getPresentation as selectPresentation } from "../../store/slices/selectors.js";
import { useAutoSave } from "../../hooks/UseAutoSave/useAutoSave.js";
import { AutoSaveContext } from "../../context/AutoSaveContext.js";
import type { Presentation } from "../../types/presentation.js";

type EditorContentProps = {
  presentation: Presentation;
  recordId?: string;
};

// Подключенбие автосохранения и contex
function EditorContent({ presentation, recordId }: EditorContentProps) {
  const { status, triggerSave } = useAutoSave(presentation, recordId);

  return (
    <AutoSaveContext.Provider value={{ status, triggerSave }}>
      <App />
    </AutoSaveContext.Provider>
  );
}

//	Загружает презентацию и помещает её в Redux
function EditorSession({ id }: { id?: string }) {
  const dispatch = useAppDispatch();
  const presentation = useSelector(selectPresentation);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPresentation(): Promise<void> {
      try {
        const data = id
          ? await getPresentation(id)
          : createPresentation("Новая презентация");

        if (active) {
          dispatch(setPresentation(data));
        }
      } catch {
        if (active) {
          setError("Не удалось загрузить презентацию.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPresentation();

    return () => {
      active = false;
      dispatch(clearPresentation());
    };
  }, [id, dispatch]);

  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/">Вернуться к списку презентаций</Link>
      </div>
    );
  }

  if (loading || !presentation) {
    return <p>Загрузка презентации...</p>;
  }

  return <EditorContent presentation={presentation} recordId={id} />;
}

//	Получает ID из адресной строки
function EditorPage() {
  const { id } = useParams();

  return <EditorSession key={id ?? "new"} id={id} />;
}

export { EditorPage };
