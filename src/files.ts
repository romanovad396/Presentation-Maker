/**
 * Открывает окно выбора картинки. Когда пользователь выбрал файл,
 * вызывает onPicked и передаёт картинку в виде строки (data URL)
 */
function pickImage(onPicked: (imageUrl: string) => void): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*"; // показывает в окне только картинки, остальное скрывает

  // сработатет в момент, когда пользователь выберет файл в окне и нажмет кнопку Открыть
  // берем самый первый элемент [0], тк в массиве files могуть быть несколько файлов одновременно
  //  new FileReader() -  объект, к-ый асинхронно читает данные из файлов на компьютере юзера
  // reader.onload срабатывает когда файл полностью прочитан
  // reader.readAsDataURL(file) - метод кодирует картинку в формат Base64, чтобы ее можно было вставить в <img>
  //   input.click(); - имитирует клик по кнопке + Изображение -> всплывает окно проводника
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onPicked(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  input.click();
}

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

export { pickImage, downloadJson };
