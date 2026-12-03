import { Injectable, signal } from '@angular/core';
import { parseCsvCommands } from './csv';
import { Robot, TABLE_SIZE, execute, parseCommand } from './robot';

export interface LogEntry {
  id: number;
  input: string;
  message: string;
  ok: boolean;
}

/** Holds the robot's state and command log as signals. */
@Injectable({ providedIn: 'root' })
export class RobotStore {
  readonly size = TABLE_SIZE;

  private readonly _robot = signal<Robot | null>(null);
  private readonly _log = signal<LogEntry[]>([]);
  private nextId = 0;

  readonly robot = this._robot.asReadonly();
  readonly log = this._log.asReadonly();

  /** Runs one or more commands, separated by newlines or semicolons. */
  run(text: string): void {
    this.runAll(text.split(/[\n;]/));
  }

  /** Runs every command found in the text of a CSV file. */
  runCsv(text: string, fileName = 'file'): void {
    const commands = parseCsvCommands(text);
    if (!commands.length) {
      this.addLog(`upload ${fileName}`, 'No commands found in file', false);
      return;
    }
    this.addLog(`upload ${fileName}`, `Running ${commands.length} command(s)`, true);
    this.runAll(commands);
  }

  runAll(commands: string[]): void {
    for (const input of commands.map((c) => c.trim()).filter(Boolean)) {
      const cmd = parseCommand(input);
      if ('error' in cmd) {
        this.addLog(input, cmd.error, false);
        continue;
      }
      const outcome = execute(this._robot(), cmd, this.size);
      this._robot.set(outcome.robot);
      this.addLog(input, outcome.message, outcome.ok);
    }
  }

  reset(): void {
    this._robot.set(null);
    this._log.set([]);
  }

  private addLog(input: string, message: string, ok: boolean): void {
    this._log.update((log) => [...log, { id: this.nextId++, input, message, ok }]);
  }
}
