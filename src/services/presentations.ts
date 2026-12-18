// Создание, загрузка, обновление и удаление
import { PresentationSchema } from "../schemas/presentation.js";
import type { Presentation } from "../types/presentation.js";
import { getAuth } from "./auth.js";
import { pb } from "./pocketbase.js";

type PresentationRecord = {
  id: string;
  data: unknown;
};

const presentations = pb.collection<PresentationRecord>("presentations");

function getUserId(): string {
  const user = getAuth();

  if (!user) {
    throw new Error("Войдите в аккаунт для работы с презентациями.");
  }

  return user.id;
}

// Преобразуем запись PocketBase в презентацию для редактора
function readPresentation(record: PresentationRecord): Presentation {
  const data: unknown =
    typeof record.data === "string" ? JSON.parse(record.data) : record.data;

  const presentation = PresentationSchema.parse(data); // проверку входного значения data по схеме

  return {
    ...presentation,
    id: record.id,
  };
}

// Запрашиваем первую страницу размером до 200 записей
async function getPresentations(): Promise<Presentation[]> {
  const userId = getUserId();
  const result = await presentations.getList(1, 100, {
    sort: "-updated",
    filter: pb.filter("user_id = {:id}", { id: userId }), // условие отбора по владельцу
  });

  return result.items.map(readPresentation);
}

async function getPresentation(id: string): Promise<Presentation> {
  getUserId();

  const record = await presentations.getOne(id);
  return readPresentation(record);
}

async function savePresentation(
  presentation: Presentation,
  recordId?: string,
): Promise<Presentation> {
  const userId = getUserId();
  const result = PresentationSchema.safeParse(presentation); // проверяет название, слайды, фоны и объекты. При ошибке запрос не отправляется

  if (!result.success) {
    throw new Error(
      `Не удалось сохранить презентацию: ${result.error.message}`,
    );
  }

  const payload = {
    name: result.data.name,
    data: JSON.stringify(result.data), // для разобранного JSON превращает значение в строку
  };

  if (recordId !== undefined) {
    const record = await presentations.update(recordId, payload);
    return readPresentation(record);
  }

  const record = await presentations.create({
    ...payload,
    user_id: userId,
  });

  return readPresentation(record);
}

async function deletePresentation(id: string): Promise<void> {
  getUserId();

  await presentations.delete(id);
}

export {
  getPresentations,
  getPresentation,
  savePresentation,
  deletePresentation,
};
