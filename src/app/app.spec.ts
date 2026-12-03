import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  function type(command: string): void {
    el.querySelector<HTMLInputElement>('app-console input[type="text"]')!.value = command;
    el.querySelector('app-console form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  const robotEl = () => el.querySelector<HTMLElement>('.robot');

  beforeEach(() => {
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('shows an empty 5x5 table until the robot is placed', () => {
    expect(el.querySelectorAll('.cell').length).toBe(25);
    type('MOVE');
    expect(robotEl()).toBeNull();
  });

  it('draws the robot where it was placed, with (0,0) at the lower left', () => {
    type('PLACE 1,2,RIGHT');
    expect(robotEl()!.style.left).toBe('20%');
    expect(robotEl()!.style.bottom).toBe('40%');
  });
});
