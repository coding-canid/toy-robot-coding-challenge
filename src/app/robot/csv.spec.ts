import { parseCsvCommands } from './csv';

describe('parseCsvCommands', () => {
  it('reads one command per row in any of the supported formats', () => {
    expect(parseCsvCommands('PLACE 1,2,UP\n"PLACE 3,3"\nPLACE,0,0,LEFT\nMOVE')).toEqual([
      'PLACE 1,2,UP',
      'PLACE 3,3',
      'PLACE 0,0,LEFT',
      'MOVE',
    ]);
  });

  it('skips the header and blank rows', () => {
    expect(parseCsvCommands('command\r\nPLACE 0,0\r\n\r\nMOVE\r\n')).toEqual(['PLACE 0,0', 'MOVE']);
  });
});
