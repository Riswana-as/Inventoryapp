export const normalizeBarcode = (value) =>
  String(value || "").trim().toUpperCase().replace(/\\s+/g, "");

export const looseNormalizeBarcode = (value) =>
  normalizeBarcode(value).replace(/[^A-Z0-9]/g, "");

export const isBarcodeMatch = (left, right) => {
  const strictLeft = normalizeBarcode(left);
  const strictRight = normalizeBarcode(right);
  if (!strictLeft || !strictRight) return false;
  if (strictLeft === strictRight) return true;
  return looseNormalizeBarcode(strictLeft) === looseNormalizeBarcode(strictRight);
};

export const getBarcodeCandidates = (rawValue) => {
  const input = String(rawValue || "").trim();
  if (!input) return [];

  const candidates = new Set([input]);

  // Try common QR payload patterns like "barcode:ABC123" or "code=ABC123".
  [":", "=", "/"].forEach((sep) => {
    const parts = input.split(sep);
    if (parts.length > 1) {
      const tail = parts[parts.length - 1].trim();
      if (tail) candidates.add(tail);
    }
  });

  // If QR contains a URL, pull common query params.
  if (input.startsWith("http://") || input.startsWith("https://")) {
    try {
      const url = new URL(input);
      ["barcode", "code", "id", "sku"].forEach((key) => {
        const value = url.searchParams.get(key);
        if (value) candidates.add(value);
      });
      const lastPathSegment = url.pathname.split("/").filter(Boolean).pop();
      if (lastPathSegment) candidates.add(lastPathSegment);
    } catch (error) {
      // ignore
    }
  }

  return Array.from(candidates);
};

