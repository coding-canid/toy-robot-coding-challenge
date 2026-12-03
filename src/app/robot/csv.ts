// One command per row. Accepts `PLACE 1,2,UP`, `"PLACE 1,2,UP"` or `PLACE,1,2,UP`,
// and skips blank rows and an optional `command` header.
export function parseCsvCommands(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/"/g, '').trim())
    .filter((line) => line && line.toLowerCase() !== 'command')
    .map((line) => line.replace(/^place\s*,\s*/i, 'PLACE '));
}
