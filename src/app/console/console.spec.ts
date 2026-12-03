import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RobotStore } from '../robot/robot.store';
import { ConsoleComponent } from './console';

describe('ConsoleComponent', () => {
  let fixture: ComponentFixture<ConsoleComponent>;
  let store: RobotStore;
  let el: HTMLElement;

  function type(command: string): void {
    el.querySelector<HTMLInputElement>('input[type="text"]')!.value = command;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsoleComponent);
    store = TestBed.inject(RobotStore);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('runs a typed command', () => {
    type('PLACE 1,2,LEFT');
    expect(store.robot()).toEqual({ x: 1, y: 2, facing: 'LEFT' });
  });

  it('marks ignored commands in the log', () => {
    type('MOVE');
    expect(el.querySelector('.entry')!.classList).toContain('ignored');
  });

  it('runs the commands in an uploaded CSV file', async () => {
    const file = new File(['PLACE 4,4,UP\nMOVE'], 'edge.csv', { type: 'text/csv' });
    await fixture.componentInstance.loadFile(file);
    expect(store.robot()).toEqual({ x: 4, y: 4, facing: 'UP' });
  });
});
