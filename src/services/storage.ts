import { getAuth } from "./auth.js";
import { pb } from "./pocketbase.js";

type ThumbnailRecord = {
  thumbnail: string;
};

async function uploadThumbnail(
  presentationId: string,
  file: File,
): Promise<string> {
  if (!getAuth()) {
    throw new Error("Войдите в аккаунт, чтобы загрузить превью.");
  }

  const formData = new FormData(); // создаем контейнер для передачи файла
  formData.append("thumbnail", file); // кладём файл в поле с именем thumbnail

  const record = await pb
    .collection<ThumbnailRecord>("presentations")
    .update(presentationId, formData);

  return pb.files.getURL(record, record.thumbnail); // возвращает ссылку на превью
}

export { uploadThumbnail };
