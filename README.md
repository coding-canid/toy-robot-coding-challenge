# Toy Robot

An Angular app that simulates a toy robot moving on a 5x5 table.

## Requirements

- Node.js 20, 22 or 24 (22 recommended)
- Chrome, for running the tests

## Running the project

```bash
npm install
npm start
```

Then open http://localhost:4200.

## Running the tests

```bash
npm test
```

This runs the tests in Chrome and re-runs them when files change. To run them once and exit:

```bash
npm test -- --watch=false
```

## Commands

The robot starts off the table. Commands are case-insensitive.

| Command | Description |
| --- | --- |
| `PLACE X,Y,F` | Places the robot at (X,Y). F is optional (`UP`, `DOWN`, `LEFT`, `RIGHT`) and defaults to `UP`. |
| `UP` / `DOWN` / `LEFT` / `RIGHT` | Turns the robot to face that direction. |
| `MOVE` | Moves the robot one square in the direction it is facing. |
| `REPORT` | Prints the robot's position as `X,Y,F`. |

(0,0) is the lower-left corner. Commands given before the robot is placed, and moves that would take it off the table, are ignored.

You can also upload a CSV file with one command per row. See `samples/commands.csv` for an example.

