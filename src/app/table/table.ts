import { Component, computed, effect, input, signal } from '@angular/core';
import { Direction, Robot } from '../robot/robot';

const ANGLE: Record<Direction, number> = { UP: 0, RIGHT: 90, DOWN: 180, LEFT: 270 };

@Component({
  selector: 'app-table',
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class TableComponent {
  readonly robot = input<Robot | null>(null);
  readonly size = input(5);

  /** Column indices left to right: 0..size-1 */
  readonly columns = computed(() => Array.from({ length: this.size() }, (_, i) => i));
  /** Row indices top to bottom: size-1..0, so (0,0) sits in the lower-left corner. */
  readonly rows = computed(() => this.columns().slice().reverse());

  /** Cumulative rotation so the robot always turns the short way (e.g. LEFT -> UP is +90, not -270). */
  readonly rotation = signal(0);

  constructor() {
    effect(() => {
      const robot = this.robot();
      if (!robot) return;
      const target = ANGLE[robot.facing];
      this.rotation.update((current) => {
        const delta = ((target - current) % 360 + 540) % 360 - 180;
        return current + delta;
      });
    });
  }

  /** Percent offsets used to position the robot over its cell. */
  cellPercent(index: number): string {
    return `${(index * 100) / this.size()}%`;
  }

  isRobotCell(x: number, y: number): boolean {
    const r = this.robot();
    return !!r && r.x === x && r.y === y;
  }
}
