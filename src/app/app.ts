import { Component, inject } from '@angular/core';
import { ConsoleComponent } from './console/console';
import { RobotStore } from './robot/robot.store';
import { TableComponent } from './table/table';

@Component({
  selector: 'app-root',
  imports: [TableComponent, ConsoleComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(RobotStore);
}
