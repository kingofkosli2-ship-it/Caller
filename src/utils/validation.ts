const PHONE_KEY = "call-me-agent-phone";
const DEFAULT_MESSAGE = "Hello. This is your scheduled call.";
const DEFAULT_MINUTES = 5;

export function getStoredPhone(): string {
  try {
    return localStorage.getItem(PHONE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function storePhone(phone: string): void {
  try {
    localStorage.setItem(PHONE_KEY, phone);
  } catch {
    // localStorage unavailable — ignore
  }
}

export function getDefaultMessage(): string {
  return DEFAULT_MESSAGE;
}

export function getDefaultMinutes(): number {
  return DEFAULT_MINUTES;
}

export function validatePhone(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return "Phone number is required";
  if (!/^\+?[1-9]\d{6,14}$/.test(trimmed.replace(/[\s\-().]/g, ""))) {
    return "Enter a valid phone number (e.g. +15551234567)";
  }
  return null;
}

export function validateMinutes(minutes: number): string | null {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return "Minutes must be greater than 0";
  }
  return null;
}

export function validateMessage(message: string): string | null {
  if (!message.trim()) return "Message is required";
  return null;
}
