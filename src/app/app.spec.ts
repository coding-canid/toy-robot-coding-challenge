import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

/** End-to-end style tests: type into the command box and check what the table shows. */
describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  function type(command: string): void {
    const input = el.querySelector<HTMLInputElement>('app-console input[type="text"]')!;
    input.value = command;
    el.querySelector('app-console form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  const robotEl = () => el.querySelector<HTMLElement>('.robot');
  const status = () => el.querySelector('.status')!.textContent!.replace(/\s+/g, ' ').trim();

  beforeEach(() => {
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('renders a 5x5 table with no robot on it', () => {
    expect(el.querySelectorAll('.cell').length).toBe(25);
    expect(robotEl()).toBeNull();
    expect(status()).toContain('off the table');
  });

  it('does not put the robot on the table for MOVE before PLACE', () => {
    type('MOVE');
    type('RIGHT');
    expect(robotEl()).toBeNull();
  });

  it('draws the robot where it was placed, with (0,0) at the lower left', () => {
    type('PLACE 1,2,RIGHT');
    expect(robotEl()!.style.left).toBe('20%');
    expect(robotEl()!.style.bottom).toBe('40%');
    expect(status()).toContain('(1, 2) facing RIGHT');
  });

  it('highlights the cell under the robot', () => {
    type('PLACE 0,0');
    const cells = el.querySelectorAll('.cell');
    // Rows render top to bottom, so (0,0) is the first cell of the last row.
    expect(cells[20].classList).toContain('active');
    expect(el.querySelectorAll('.cell.active').length).toBe(1);
  });

  it('keeps the robot on the table when told to move past the edge', () => {
    type('PLACE 3,0,RIGHT');
    type('MOVE; MOVE; MOVE');
    expect(status()).toContain('(4, 0) facing RIGHT');
    expect(robotEl()!.style.left).toBe('80%');
  });
});
