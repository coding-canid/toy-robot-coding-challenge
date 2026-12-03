/**
 * Pure, framework-free robot logic: parsing commands and applying them.
 * Kept separate from Angular so it is trivial to unit test.
 */

export const TABLE_SIZE = 5;

export const DIRECTIONS = ['UP', 'RIGHT', 'DOWN', 'LEFT'] as const;
export type Direction = (typeof DIRECTIONS)[number];

export interface Robot {
  x: number;
  y: number;
  facing: Direction;
}

export type Command =
  | { kind: 'PLACE'; x: number; y: number; facing?: Direction }
  | { kind: 'FACE'; facing: Direction }
  | { kind: 'MOVE' }
  | { kind: 'REPORT' };

export interface ParseError {
  error: string;
}

export interface Outcome {
  /** Robot state after the command; null means the robot is off the table. */
  robot: Robot | null;
  /** Human-readable result for the command log. */
  message: string;
  /** False when the command was ignored. */
  ok: boolean;
}

const STEP: Record<Direction, { dx: number; dy: number }> = {
  UP: { dx: 0, dy: 1 },
  DOWN: { dx: 0, dy: -1 },
  LEFT: { dx: -1, dy: 0 },
  RIGHT: { dx: 1, dy: 0 },
};

const PLACE_PATTERN =
  /^PLACE\s+(-?\d+)\s*[,\s]\s*(-?\d+)(?:\s*[,\s]\s*(UP|DOWN|LEFT|RIGHT))?$/;

export function isDirection(value: string): value is Direction {
  return (DIRECTIONS as readonly string[]).includes(value);
}

export function isOnTable(x: number, y: number, size = TABLE_SIZE): boolean {
  return x >= 0 && y >= 0 && x < size && y < size;
}

/**
 * Parses a single command. Case-insensitive.
 * Accepts: PLACE X,Y | PLACE X,Y,F | UP | DOWN | LEFT | RIGHT | MOVE | REPORT
 */
export function parseCommand(raw: string): Command | ParseError {
  const input = raw.trim().replace(/\s+/g, ' ').toUpperCase();

  if (input === 'MOVE') return { kind: 'MOVE' };
  if (input === 'REPORT') return { kind: 'REPORT' };
  if (isDirection(input)) return { kind: 'FACE', facing: input };

  if (input.startsWith('PLACE')) {
    const match = PLACE_PATTERN.exec(input);
    if (!match) {
      return { error: 'PLACE needs coordinates, e.g. PLACE 1,2 or PLACE 1,2,UP' };
    }
    const [, x, y, facing] = match;
    return {
      kind: 'PLACE',
      x: Number(x),
      y: Number(y),
      facing: facing as Direction | undefined,
    };
  }

  return { error: `Unknown command "${raw.trim()}"` };
}

/** Applies a command to the current state and returns the new state. */
export function execute(robot: Robot | null, cmd: Command, size = TABLE_SIZE): Outcome {
  if (cmd.kind === 'PLACE') {
    if (!isOnTable(cmd.x, cmd.y, size)) {
      return { robot, ok: false, message: `Ignored: (${cmd.x}, ${cmd.y}) is off the table` };
    }
    const facing = cmd.facing ?? 'UP';
    return {
      robot: { x: cmd.x, y: cmd.y, facing },
      ok: true,
      message: `Placed at (${cmd.x}, ${cmd.y}) facing ${facing}`,
    };
  }

  // Every other command needs the robot on the table first.
  if (!robot) {
    return { robot, ok: false, message: 'Ignored: place the robot on the table first' };
  }

  switch (cmd.kind) {
    case 'FACE':
      return { robot: { ...robot, facing: cmd.facing }, ok: true, message: `Now facing ${cmd.facing}` };

    case 'MOVE': {
      const { dx, dy } = STEP[robot.facing];
      const x = robot.x + dx;
      const y = robot.y + dy;
      if (!isOnTable(x, y, size)) {
        return {
          robot,
          ok: false,
          message: `Ignored: moving ${robot.facing} from (${robot.x}, ${robot.y}) would fall off the table`,
        };
      }
      return { robot: { ...robot, x, y }, ok: true, message: `Moved to (${x}, ${y})` };
    }

    case 'REPORT':
      return { robot, ok: true, message: `${robot.x},${robot.y},${robot.facing}` };
  }
}
