// Генерирует уникальный id: время + случайная часть
function generateId(): string {
  const timestamp = Date.now().toString(36); // Date.now() -  возвращает количество миллисекунд, прошедших с определённого момента времени,  toString(36) - здесь число превращается в строку с основанием 36
  const randomPart = Math.random().toString(36).substring(2, 8); // создаём случайное число от 0 до 1, снова превращаем его в строку,  substring(2, 8) берёт часть строки от символа с индексом 2 до 8
  return `${timestamp}-${randomPart}`; // время + "-" + случайная часть
}

export { generateId };
