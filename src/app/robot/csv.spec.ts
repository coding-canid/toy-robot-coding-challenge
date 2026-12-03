import { parseCsvCommands } from './csv';

describe('parseCsvCommands', () => {
  it('reads one command per row', () => {
    expect(parseCsvCommands('PLACE 1,2,UP\nMOVE\nLEFT\nREPORT')).toEqual(['PLACE 1,2,UP', 'MOVE', 'LEFT', 'REPORT']);
  });

  it('joins PLACE arguments split across cells', () => {
    expect(parseCsvCommands('PLACE,1,2,UP\nPLACE,3,4')).toEqual(['PLACE 1,2,UP', 'PLACE 3,4']);
  });

  it('unwraps quoted cells, keeping commas inside quotes', () => {
    expect(parseCsvCommands('"PLACE 0,0,RIGHT"\n"MOVE"')).toEqual(['PLACE 0,0,RIGHT', 'MOVE']);
    expect(parseCsvCommands('PLACE,"2,3",DOWN')).toEqual(['PLACE 2,3,DOWN']);
  });

  it('skips a header row, blank rows, a BOM and Windows line endings', () => {
    expect(parseCsvCommands('﻿command\r\nPLACE 0,0\r\n\r\n  \r\nMOVE\r\n')).toEqual(['PLACE 0,0', 'MOVE']);
  });

  it('returns nothing for an empty file', () => {
    expect(parseCsvCommands('')).toEqual([]);
    expect(parseCsvCommands('\n\n')).toEqual([]);
  });

  it('passes invalid rows through so they can be reported', () => {
    expect(parseCsvCommands('JUMP\nMOVE')).toEqual(['JUMP', 'MOVE']);
  });
});
