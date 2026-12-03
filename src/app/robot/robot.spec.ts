import { Outcome, Robot, execute, parseCommand } from './robot';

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

function run(...lines: string[]): Robot | null {
  return runAll(...lines).at(-1)!.robot;
}

describe('parseCommand', () => {
  it('parses commands case-insensitively', () => {
    expect(parseCommand('move')).toEqual({ kind: 'MOVE' });
    expect(parseCommand('left')).toEqual({ kind: 'FACE', facing: 'LEFT' });
    expect(parseCommand('report')).toEqual({ kind: 'REPORT' });
  });

  it('parses PLACE with and without a direction', () => {
    expect(parseCommand('PLACE 1,2')).toEqual({ kind: 'PLACE', x: 1, y: 2, facing: undefined });
    expect(parseCommand('place 3,4,down')).toEqual({ kind: 'PLACE', x: 3, y: 4, facing: 'DOWN' });
  });

  it('rejects invalid commands', () => {
    expect('error' in parseCommand('JUMP')).toBeTrue();
    expect('error' in parseCommand('PLACE')).toBeTrue();
    expect('error' in parseCommand('PLACE 1,2,NORTHWEST')).toBeTrue();
  });
});

describe('execute', () => {
  it('ignores MOVE, turns and REPORT before the robot is placed', () => {
    const outcomes = runAll('MOVE', 'LEFT', 'REPORT');
    expect(outcomes.every((o) => !o.ok && o.robot === null)).toBeTrue();
  });

  it('places the robot, facing UP by default', () => {
    expect(run('PLACE 2,2')).toEqual({ x: 2, y: 2, facing: 'UP' });
  });

  it('ignores a PLACE off the table', () => {
    expect(run('PLACE 5,0')).toBeNull();
    expect(run('PLACE 1,1', 'PLACE -1,3')).toEqual({ x: 1, y: 1, facing: 'UP' });
  });

  it('turns and moves one square at a time', () => {
    expect(run('PLACE 0,0', 'MOVE', 'RIGHT', 'MOVE', 'MOVE')).toEqual({ x: 2, y: 1, facing: 'RIGHT' });
  });

  it('does not move off any edge of the table', () => {
    expect(run('PLACE 2,4,UP', 'MOVE')).toEqual({ x: 2, y: 4, facing: 'UP' });
    expect(run('PLACE 2,0,DOWN', 'MOVE')).toEqual({ x: 2, y: 0, facing: 'DOWN' });
    expect(run('PLACE 0,2,LEFT', 'MOVE')).toEqual({ x: 0, y: 2, facing: 'LEFT' });
    expect(run('PLACE 4,2,RIGHT', 'MOVE')).toEqual({ x: 4, y: 2, facing: 'RIGHT' });
  });

  it('stops at the edge and keeps accepting commands', () => {
    expect(run('PLACE 0,0', 'MOVE', 'MOVE', 'MOVE', 'MOVE', 'MOVE', 'MOVE', 'DOWN', 'MOVE')).toEqual({
      x: 0,
      y: 3,
      facing: 'DOWN',
    });
  });

  it('reports the position as X,Y,F', () => {
    expect(runAll('PLACE 1,3,LEFT', 'REPORT')[1].message).toBe('1,3,LEFT');
  });
});
