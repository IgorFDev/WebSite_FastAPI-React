import { forwardRef, useRef, useImperativeHandle } from 'react';
import type { ChangeEvent, InputHTMLAttributes } from 'react';

/* ---------- Чистые функции ---------- */

const onlyDigits = (s: string): string => s.replace(/\D/g, '');

/** Приводим к 11 цифрам, начиная с 7. 8xxxxxxxxxx → 7xxxxxxxxxx */
const normalize = (digits: string): string => {
  let d = digits;
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1);
  if (d[0] !== '7') d = '7' + d;
  return d.slice(0, 11);
};

/** Собираем строку по маске из нормализованных цифр */
const format = (d: string): string => {
  if (!d) return '';
  let out = '+7';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length > 4) out += ') ' + d.slice(4, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  if (d.length > 9) out += '-' + d.slice(9, 11);
  return out;
};

/* ---------- Пропсы ---------- */

/**
 * Отсекаем нативный onChange/type/inputMode/placeholder,
 * потому что ими управляет сам компонент.
 */
export interface PhoneInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'type' | 'inputMode' | 'placeholder'
  > {
  /** Отформатированная строка вида "+7 (999) 123-45-67" */
  value: string;
  /** Наружу отдаём отформатированную строку */
  onChange: (value: string) => void;
  /** true — вернуть «чистые» цифры без маски: "+79991234567" */
  returnDigits?: boolean;
}

/* ---------- Компонент ---------- */

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  function PhoneInput(
    { value, onChange, returnDigits = false, ...rest },
    forwardedRef,
  ) {
    const innerRef = useRef<HTMLInputElement>(null);

    // Прокидываем реф наружу, сохраняя локальный
    useImperativeHandle(forwardedRef, () => innerRef.current!, []);

    const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
      const el = e.currentTarget;
      const raw = el.value;
      const caret = el.selectionStart ?? raw.length;

      const rawDigits = onlyDigits(raw);
      const left = onlyDigits(raw.slice(0, caret)).length;

      const d = normalize(rawDigits);
      const formatted = format(d);

      // Отдаём наружу: с маской либо чистые цифры (+7...)
      onChange(returnDigits ? (d ? '+' + d : '') : formatted);

      // Восстанавливаем каретку после пере-рендера
      requestAnimationFrame(() => {
        const node = innerRef.current;
        if (!node) return;

        let n = left;
        if (rawDigits && rawDigits[0] !== '7' && rawDigits[0] !== '8') n += 1;
        n = Math.min(n, d.length);

        if (n === 0) {
          node.setSelectionRange(0, 0);
          return;
        }

        let seen = 0;
        let pos = formatted.length;
        for (let i = 0; i < formatted.length; i++) {
          if (formatted[i] >= '0' && formatted[i] <= '9') {
            if (++seen === n) {
              pos = i + 1;
              break;
            }
          }
        }
        node.setSelectionRange(pos, pos);
      });
    };

    return (
      <input
        ref={innerRef}
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="+7"
        value={value}
        onChange={handleChange}
        {...rest}
      />
    );
  },
);