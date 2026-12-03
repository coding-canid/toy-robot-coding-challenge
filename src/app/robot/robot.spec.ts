import { Command, Outcome, Robot, TABLE_SIZE, execute, parseCommand } from './robot';

/** Parses and executes a sequence of commands, returning every outcome. */
function runAll(...lines: string[]): Outcome[] {
  let robot: Robot | null = null;
  return lines.map((line) => {
    const cmd = parseCommand(line);
    if ('error' in cmd) throw new Error(cmd.error);
    const outcome = execute(robot, cmd);
    robot = outcome.robot;
    return outcome;
  });
}

/** Final robot state after a sequence of commands. */
function run(...lines: string[]): Robot | null {
  return runAll(...lines).at(-1)!.robot;
}

describe('parseCommand', () => {
  it('parses simple commands case-insensitively', () => {
    expect(parseCommand('move')).toEqual({ kind: 'MOVE' });
    expect(parseCommand(' Report ')).toEqual({ kind: 'REPORT' });
    expect(parseCommand('left')).toEqual({ kind: 'FACE', facing: 'LEFT' });
    expect(parseCommand('Up')).toEqual({ kind: 'FACE', facing: 'UP' });
  });

  it('parses PLACE with and without a facing', () => {
    expect(parseCommand('PLACE 1,2')).toEqual({ kind: 'PLACE', x: 1, y: 2, facing: undefined });
    expect(parseCommand('place 3, 4, down')).toEqual({ kind: 'PLACE', x: 3, y: 4, facing: 'DOWN' });
    expect(parseCommand('PLACE 0 0 RIGHT')).toEqual({ kind: 'PLACE', x: 0, y: 0, facing: 'RIGHT' });
  });

  it('rejects unknown and malformed commands', () => {
    for (const bad of ['', 'JUMP', 'PLACE', 'PLACE 1', 'PLACE a,b', 'PLACE 1,2,NORTHWEST', 'MOVE 2', 'MOVEMOVE']) {
      expect('error' in parseCommand(bad)).withContext(`"${bad}"`).toBeTrue();
    }
  });
});

describe('execute: before the robot is placed', () => {
  const offTable = null;

  for (const cmd of [
    { kind: 'MOVE' },
    { kind: 'REPORT' },
    { kind: 'FACE', facing: 'LEFT' },
  ] as Command[]) {
    it(`ignores ${cmd.kind}`, () => {
      const outcome = execute(offTable, cmd);
      expect(outcome.ok).toBeFalse();
      expect(outcome.robot).toBeNull();
      expect(outcome.message).toContain('place the robot');
    });
  }

  it('stays off the table through a whole sequence of non-PLACE commands', () => {
    const outcomes = runAll('MOVE', 'LEFT', 'MOVE', 'REPORT');
    expect(outcomes.every((o) => !o.ok && o.robot === null)).toBeTrue();
  });

  it('accepts commands once it has been placed', () => {
    expect(run('MOVE', 'PLACE 1,1', 'MOVE')).toEqual({ x: 1, y: 2, facing: 'UP' });
  });
});

describe('execute: PLACE', () => {
  it('places the robot facing UP by default', () => {
    expect(run('PLACE 2,2')).toEqual({ x: 2, y: 2, facing: 'UP' });
  });

  it('accepts every corner of the table', () => {
    const max = TABLE_SIZE - 1;
    for (const [x, y] of [[0, 0], [0, max], [max, 0], [max, max]]) {
      expect(run(`PLACE ${x},${y}`)).toEqual({ x, y, facing: 'UP' });
    }
  });

  it('ignores a PLACE off the table when the robot is not placed yet', () => {
    for (const spot of ['5,0', '0,5', '-1,0', '0,-1', '10,10']) {
      const [outcome] = runAll(`PLACE ${spot}`);
      expect(outcome.ok).withContext(spot).toBeFalse();
      expect(outcome.robot).withContext(spot).toBeNull();
    }
  });

  it('keeps the current position when a later PLACE is off the table', () => {
    expect(run('PLACE 1,1,LEFT', 'PLACE -1,3')).toEqual({ x: 1, y: 1, facing: 'LEFT' });
  });

  it('can re-place the robot somewhere else', () => {
    expect(run('PLACE 1,1', 'PLACE 3,4,DOWN')).toEqual({ x: 3, y: 4, facing: 'DOWN' });
  });
});

describe('execute: turning and moving', () => {
  it('turns to face the given direction without moving', () => {
    expect(run('PLACE 2,2', 'RIGHT')).toEqual({ x: 2, y: 2, facing: 'RIGHT' });
    expect(run('PLACE 2,2', 'DOWN', 'LEFT')).toEqual({ x: 2, y: 2, facing: 'LEFT' });
  });

  it('moves one square in the direction it faces', () => {
    expect(run('PLACE 2,2,UP', 'MOVE')).toEqual({ x: 2, y: 3, facing: 'UP' });
    expect(run('PLACE 2,2,DOWN', 'MOVE')).toEqual({ x: 2, y: 1, facing: 'DOWN' });
    expect(run('PLACE 2,2,LEFT', 'MOVE')).toEqual({ x: 1, y: 2, facing: 'LEFT' });
    expect(run('PLACE 2,2,RIGHT', 'MOVE')).toEqual({ x: 3, y: 2, facing: 'RIGHT' });
  });

  it('follows a longer path', () => {
    expect(run('PLACE 0,0', 'MOVE', 'MOVE', 'RIGHT', 'MOVE', 'DOWN', 'MOVE')).toEqual({ x: 1, y: 1, facing: 'DOWN' });
  });
});

describe('execute: never falls off the table', () => {
  const max = TABLE_SIZE - 1;
  const edges = [
    { place: `PLACE 2,${max},UP`, name: 'top edge' },
    { place: 'PLACE 2,0,DOWN', name: 'bottom edge' },
    { place: 'PLACE 0,2,LEFT', name: 'left edge' },
    { place: `PLACE ${max},2,RIGHT`, name: 'right edge' },
  ];

  for (const { place, name } of edges) {
    it(`ignores a MOVE over the ${name}`, () => {
      const [placed, moved] = runAll(place, 'MOVE');
      expect(moved.ok).toBeFalse();
      expect(moved.message).toContain('fall off');
      expect(moved.robot).toEqual(placed.robot);
    });
  }

  it('ignores moves off both sides of a corner', () => {
    expect(run('PLACE 0,0,DOWN', 'MOVE', 'LEFT', 'MOVE')).toEqual({ x: 0, y: 0, facing: 'LEFT' });
    expect(run(`PLACE ${max},${max},UP`, 'MOVE', 'RIGHT', 'MOVE')).toEqual({ x: max, y: max, facing: 'RIGHT' });
  });

  it('stops at the edge after many moves and keeps working afterwards', () => {
    const moves = Array<string>(20).fill('MOVE');
    expect(run('PLACE 0,0,UP', ...moves)).toEqual({ x: 0, y: max, facing: 'UP' });
    expect(run('PLACE 0,0,UP', ...moves, 'DOWN', 'MOVE')).toEqual({ x: 0, y: max - 1, facing: 'DOWN' });
  });

  it('never reports a position outside the table, whatever the commands', () => {
    const pool = ['MOVE', 'MOVE', 'MOVE', 'UP', 'DOWN', 'LEFT', 'RIGHT'];
    let seed = 42;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const lines = ['PLACE 2,2', ...Array.from({ length: 500 }, () => pool[Math.floor(random() * pool.length)])];
    for (const { robot } of runAll(...lines)) {
      expect(robot!.x).toBeGreaterThanOrEqual(0);
      expect(robot!.y).toBeGreaterThanOrEqual(0);
      expect(robot!.x).toBeLessThan(TABLE_SIZE);
      expect(robot!.y).toBeLessThan(TABLE_SIZE);
    }
  });
});

describe('execute: REPORT', () => {
  it('reports position as X,Y,F without changing state', () => {
    const robot: Robot = { x: 1, y: 3, facing: 'LEFT' };
    const outcome = execute(robot, { kind: 'REPORT' });
    expect(outcome.message).toBe('1,3,LEFT');
    expect(outcome.robot).toEqual(robot);
  });
});
