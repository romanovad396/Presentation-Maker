// страница «Мои презентации» и удаление
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  deletePresentation,
  getPresentations,
} from "../../services/presentations.js";
import type { Presentation } from "../../types/presentation.js";

function PresentationsPage() {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true); // пока ждем, ответ показывает Загрузка
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null); // ошибка удаления
  const [deletingId, setDeletingId] = useState<string | null>(null); // при удалении записываем id презентации

  useEffect(() => {
    let active = true;

    async function loadPresentations(): Promise<void> {
      try {
        const data = await getPresentations();

        if (active) {
          setPresentations(data); // кладёт полученный список в состояние
        }
      } catch {
        if (active) {
          setLoadError("Не удалось загрузить презентации.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPresentations();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id: string): Promise<void> {
    setDeleteError(null); // убирает сообщение от предыдущей попытки удаления
    setDeletingId(id);

    try {
      await deletePresentation(id);
      setPresentations((current) =>
        current.filter((presentation) => presentation.id !== id),
      );
    } catch {
      setDeleteError("Не удалось удалить презентацию.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main>
      <h1>Мои презентации</h1>
      <Link to="/editor">Создать новую</Link>

      {loading && <p role="status">Загрузка…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {deleteError && <p role="alert">{deleteError}</p>}

      {!loading && !loadError && presentations.length === 0 && (
        <p>У вас пока нет сохранённых презентаций.</p>
      )}

      {presentations.length > 0 && (
        <ul>
          {presentations.map((presentation) => (
            <li key={presentation.id}>
              <Link to={`/editor/${presentation.id}`}>{presentation.name}</Link>{" "}
              <Link to={`/view/${presentation.id}`}>Просмотр</Link>{" "}
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => void handleDelete(presentation.id)}
              >
                {deletingId === presentation.id ? "Удаление…" : "Удалить"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export { PresentationsPage };
