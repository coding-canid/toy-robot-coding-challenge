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

  readonly columns = computed(() => Array.from({ length: this.size() }, (_, i) => i));
  // Rows render top to bottom, so reverse them to put (0,0) in the lower-left corner.
  readonly rows = computed(() => this.columns().slice().reverse());

  // Kept as a running total so the CSS transition always turns the short way
  // (LEFT -> UP animates +90deg instead of -270deg).
  readonly rotation = signal(0);

  constructor() {
    effect(() => {
      const robot = this.robot();
      if (!robot) return;
      this.rotation.update((current) => {
        let delta = (ANGLE[robot.facing] - current) % 360;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return current + delta;
      });
    });
  }

  cellPercent(index: number): string {
    return `${(index * 100) / this.size()}%`;
  }

  isRobotCell(x: number, y: number): boolean {
    const r = this.robot();
    return !!r && r.x === x && r.y === y;
  }
}
