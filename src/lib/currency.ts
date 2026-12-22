/** Accept Khmer digits and grouped amounts such as ៤ ១០០ and 4,100. */
export function readAmount(value: string, whole = false): number | null {
  const digits = value.trim().replace(/[០-៩]/g, digit => String(digit.charCodeAt(0) - 0x17e0));
  if (whole && digits.includes(".")) return null;
  if (!/^(?:(?:\d+|\d{1,3}(?:[,\s]\d{3})+)(?:\.\d*)?|\.\d+)$/.test(digits)) return null;
  const amount = Number(digits.replace(/[,\s]/g, ""));
  return amount <= Number.MAX_SAFE_INTEGER ? amount : null;
}
