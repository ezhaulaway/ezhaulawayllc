/** Digits only, so formatted numbers still count toward the 10-digit minimum. */
export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** Instant estimate and quote form both need a number the crew can call or text. */
export function isReachablePhone(phone: string): boolean {
  return phoneDigits(phone).length >= 10;
}

export const PHONE_REQUIRED_MESSAGE = "Please add a phone number we can reach you at.";
