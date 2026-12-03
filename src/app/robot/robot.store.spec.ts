import { TestBed } from '@angular/core/testing';
import { RobotStore } from './robot.store';

describe('RobotStore', () => {
  let store: RobotStore;

  beforeEach(() => {
    store = TestBed.inject(RobotStore);
  });

  it('starts with the robot off the table and an empty log', () => {
    expect(store.robot()).toBeNull();
    expect(store.log()).toEqual([]);
  });

  it('ignores commands sent before PLACE and logs why', () => {
    store.run('MOVE; LEFT; REPORT');
    expect(store.robot()).toBeNull();
    expect(store.log().length).toBe(3);
    expect(store.log().every((e) => !e.ok)).toBeTrue();
  });

  it('logs invalid commands without changing state', () => {
    store.run('PLACE 1,1');
    store.run('JUMP');
    store.run('PLACE 9,9');
    expect(store.robot()).toEqual({ x: 1, y: 1, facing: 'UP' });
    expect(store.log().map((e) => e.ok)).toEqual([true, false, false]);
  });

  it('runs commands separated by semicolons or newlines', () => {
    store.run('PLACE 0,0,RIGHT; MOVE\nMOVE');
    expect(store.robot()).toEqual({ x: 2, y: 0, facing: 'RIGHT' });
  });

  it('keeps the robot on the table at an edge', () => {
    store.run('PLACE 4,4,RIGHT; MOVE; UP; MOVE');
    expect(store.robot()).toEqual({ x: 4, y: 4, facing: 'UP' });
    expect(store.log().filter((e) => !e.ok).length).toBe(2);
  });

  it('runs a CSV of commands and logs the upload', () => {
    store.runCsv('command\nPLACE,0,0,UP\nMOVE\nMOVE\nRIGHT\nMOVE', 'moves.csv');
    expect(store.robot()).toEqual({ x: 1, y: 2, facing: 'RIGHT' });
    expect(store.log()[0]).toEqual(jasmine.objectContaining({ input: 'upload moves.csv', ok: true }));
    expect(store.log().length).toBe(6);
  });

  it('applies the same rules to CSV commands', () => {
    store.runCsv('MOVE\nPLACE,0,4,UP\nMOVE\nJUMP\nREPORT');
    expect(store.robot()).toEqual({ x: 0, y: 4, facing: 'UP' });
    const results = store.log().slice(1).map((e) => e.ok);
    expect(results).toEqual([false, true, false, false, true]);
  });

  it('reports an empty CSV', () => {
    store.runCsv('\n', 'empty.csv');
    expect(store.robot()).toBeNull();
    expect(store.log()).toEqual([jasmine.objectContaining({ ok: false, message: 'No commands found in file' })]);
  });

  it('reset takes the robot off the table and clears the log', () => {
    store.run('PLACE 2,2; MOVE');
    store.reset();
    expect(store.robot()).toBeNull();
    expect(store.log()).toEqual([]);
  });
});
