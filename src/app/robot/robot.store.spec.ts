import { TestBed } from '@angular/core/testing';
import { RobotStore } from './robot.store';

describe('RobotStore', () => {
  let store: RobotStore;

  beforeEach(() => {
    store = TestBed.inject(RobotStore);
  });

  it('starts off the table', () => {
    expect(store.robot()).toBeNull();
  });

  it('logs ignored and invalid commands without changing state', () => {
    store.run('MOVE; PLACE 1,1; JUMP; PLACE 9,9');
    expect(store.robot()).toEqual({ x: 1, y: 1, facing: 'UP' });
    expect(store.log().map((e) => e.ok)).toEqual([false, true, false, false]);
  });

  it('runs commands from a CSV file', () => {
    store.runCsv('PLACE,0,0,UP\nMOVE\nRIGHT\nMOVE', 'moves.csv');
    expect(store.robot()).toEqual({ x: 1, y: 1, facing: 'RIGHT' });
    expect(store.log()[0].input).toBe('upload moves.csv');
  });

  it('reset takes the robot off the table and clears the log', () => {
    store.run('PLACE 2,2');
    store.reset();
    expect(store.robot()).toBeNull();
    expect(store.log()).toEqual([]);
  });
});
