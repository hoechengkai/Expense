export const sanitizeAmount = (text: string) => {
    let cleaned = text.replace(/[^0-9.]/g, "");

    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = parts[0] + "." + parts[1];
    }

    if (cleaned.includes(".")) {
      const [int, dec] = cleaned.split(".");
      cleaned = int + "." + dec.slice(0, 2);
    }

    return cleaned;
  };