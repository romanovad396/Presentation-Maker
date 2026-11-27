//  Скачивает JSON на компьютер пользователя под заданным именем файла
//  Объект Blob превращает строку json в файл в оперативной памяти браузера
//  URL.createObjectURL(blob) - генерирует специальную временную внутреннюю ссылку, по к-ой браузер прочитает данные файла
//  link.download  - браузер при клике на ссылку принудительно начинает скачивание файла и предлагает сохранить его под именем fileName
//  link.click(); - в браузере мгновенно вылетает стандартное уведомление о загрузке файла
//  URL.revokeObjectURL(url) - уничтожает временную Blob-ссылку чтобы после скачивания не держать его в кэше вкладки
function downloadJson(fileName: string, json: string): void {
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}

export { downloadJson };
