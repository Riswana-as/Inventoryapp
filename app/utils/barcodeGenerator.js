// Generates a unique barcode with timestamp + random segment.
// Avoids UUID/Hermes issues in some Expo environments.
export const generateBarcode = () => {
  const timePart = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${timePart}-${randomPart}`.toUpperCase();
};

