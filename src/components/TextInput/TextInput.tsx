import styles from "./TextInput.module.css";

type TextInputProps = {
  value: string; // то, что напечатано только что  в поле
  placeholder?: string;
  type?: "text" | "color" | "number";
  onChange?: (value: string) => void; // функция, которая сработает, когда пользователь начнет стирать или вводить текст, наверх передает новое значение
  className?: string;
};

function TextInput({
  value,
  placeholder,
  type = "text", // дефолтное значение
  onChange,
  className,
}: TextInputProps) {
  const classes = className ? `${styles.input} ${className}` : styles.input;

  return (
    <input
      className={classes}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange?.(event.target.value)} // когда пользователь нажимает клавишу на клавиатуре, браузер создает событие.
      // event.target.value - то, что пользователь только что напечатал. ?. - безопасный вызов(проверка передали ли ф-ю)
    />
  );
}

export { TextInput };
