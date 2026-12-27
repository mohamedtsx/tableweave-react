// Arabic-Indic and Eastern Arabic-Indic digits share the same low nibble.
export function latinDigits(text: string) {
  return text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15));
}
