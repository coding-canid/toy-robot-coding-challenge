import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { RobotStore } from '../robot/robot.store';

@Component({
  selector: 'app-console',
  templateUrl: './console.html',
  styleUrl: './console.css',
})
export class ConsoleComponent {
  protected readonly store = inject(RobotStore);

  private readonly logEl = viewChild<ElementRef<HTMLElement>>('logEl');

  /** Previously entered commands, for Up/Down arrow recall. */
  private history: string[] = [];
  private historyIndex = 0;

  constructor() {
    // Keep the newest log entry in view.
    effect(() => {
      this.store.log();
      const el = this.logEl()?.nativeElement;
      if (el) queueMicrotask(() => (el.scrollTop = el.scrollHeight));
    });
  }

  submit(field: HTMLInputElement): void {
    const value = field.value.trim();
    if (!value) return;
    this.store.run(value);
    this.history.push(value);
    this.historyIndex = this.history.length;
    field.value = '';
  }

  /** Change handler for the file input. */
  onFileSelected(event: Event): Promise<void> {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = ''; // allow re-uploading the same file
    return file ? this.loadFile(file) : Promise.resolve();
  }

  async loadFile(file: File): Promise<void> {
    this.store.runCsv(await file.text(), file.name);
  }

  recall(event: Event, field: HTMLInputElement, step: -1 | 1): void {
    if (!this.history.length) return;
    event.preventDefault();
    this.historyIndex = Math.min(Math.max(this.historyIndex + step, 0), this.history.length);
    field.value = this.history[this.historyIndex] ?? '';
  }
}
