import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RobotStore } from '../robot/robot.store';
import { ConsoleComponent } from './console';

describe('ConsoleComponent', () => {
  let fixture: ComponentFixture<ConsoleComponent>;
  let component: ConsoleComponent;
  let store: RobotStore;
  let el: HTMLElement;

  function type(command: string): void {
    const input = el.querySelector<HTMLInputElement>('input[type="text"]')!;
    input.value = command;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsoleComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(RobotStore);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('runs a typed command and clears the box', () => {
    type('PLACE 1,2,LEFT');
    expect(store.robot()).toEqual({ x: 1, y: 2, facing: 'LEFT' });
    expect(el.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe('');
  });

  it('shows ignored commands as ignored in the log', () => {
    type('MOVE');
    const entry = el.querySelector('.entry')!;
    expect(entry.classList).toContain('ignored');
    expect(entry.textContent).toContain('place the robot');
  });

  it('runs every command in an uploaded CSV file', async () => {
    const file = new File(['PLACE,0,0,UP\nMOVE\nRIGHT\nMOVE'], 'route.csv', { type: 'text/csv' });
    await component.loadFile(file);
    fixture.detectChanges();

    expect(store.robot()).toEqual({ x: 1, y: 1, facing: 'RIGHT' });
    expect(el.querySelector('.entry')!.textContent).toContain('upload route.csv');
  });

  it('loads a file picked through the file input', async () => {
    const spy = spyOn(component, 'loadFile').and.callThrough();
    const input = el.querySelector<HTMLInputElement>('[data-testid="csv-input"]')!;
    const transfer = new DataTransfer();
    transfer.items.add(new File(['PLACE 4,4,UP\nMOVE'], 'edge.csv', { type: 'text/csv' }));
    input.files = transfer.files;

    input.dispatchEvent(new Event('change'));
    await spy.calls.mostRecent().returnValue;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(store.robot()).toEqual({ x: 4, y: 4, facing: 'UP' }); // MOVE off the top edge was ignored
  });

  it('reset takes the robot off the table', () => {
    type('PLACE 2,2');
    el.querySelector<HTMLButtonElement>('button.link')!.click();
    fixture.detectChanges();
    expect(store.robot()).toBeNull();
    expect(el.querySelector('.empty')).not.toBeNull();
  });
});
