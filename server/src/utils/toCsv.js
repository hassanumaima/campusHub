// Spreadsheets run cells that start with = + - or @ as formulas.
// A leading apostrophe makes them plain text.
const FORMULA_START = /^(\s*[=+\-@]|[\t\r\n])/;

const toCell = (value) => {
  const text = String(value);
  const safeText = FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
};

// The first character (BOM) tells Excel that the file is UTF-8.
export const toCsv = (rows) => `\uFEFF${rows.map((row) => row.map(toCell).join(',')).join('\r\n')}`;
