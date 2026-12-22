/** Returns `+91XXXXXXXXXX` for a valid Indian mobile number, otherwise null. */
export function indianMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  let local = "";
  if (digits.length === 10) local = digits;
  else if (digits.length === 11 && digits.startsWith("0")) local = digits.slice(1);
  else if (digits.length === 12 && digits.startsWith("91")) local = digits.slice(2);
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}
