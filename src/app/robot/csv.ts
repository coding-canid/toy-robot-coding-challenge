/**
 * Turns the text of a CSV file into a list of command strings, one per row.
 *
 * Each of these row formats works:
 *   PLACE,1,2,UP        -> "PLACE 1,2,UP"
 *   "PLACE 1,2,UP"      -> "PLACE 1,2,UP"
 *   MOVE                -> "MOVE"
 * Blank rows are skipped, and so is an optional "command" header row.
 */
export function parseCsvCommands(text: string): string[] {
  const rows = text
    .replace(/^﻿/, '') // strip a byte-order mark if Excel added one
    .split(/\r?\n/)
    .map((row) => splitRow(row).filter(Boolean))
    .filter((cells) => cells.length > 0);

  if (rows.length && /^commands?$/i.test(rows[0].join(','))) {
    rows.shift();
  }

  return rows.map((cells) => {
    const [first, ...rest] = cells;
    if (first.toUpperCase() === 'PLACE' && rest.length) {
      return `PLACE ${rest.join(',')}`;
    }
    return cells.join(',');
  });
}

/** Splits one CSV row into trimmed cells, respecting double quotes ("" is an escaped quote). */
function splitRow(row: string): string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (quoted) {
      if (ch === '"' && row[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += ch;
    }
  }
  cells.push(cell.trim());
  return cells;
}
