# Sudoku Project Instructions

## Project Goal

Refactor the existing Flask Sudoku application into a modern, modular,
maintainable Sudoku game while preserving existing functionality.

## Technology

- Python
- Flask
- HTML
- CSS
- JavaScript
- Browser localStorage
- Automated tests

## Code Standards

- Use clear and descriptive names.
- Keep functions small and focused.
- Use modular and reusable components.
- Avoid unnecessary duplication.
- Add comments only where they improve understanding.
- Use consistent formatting.
- Handle errors safely.
- Do not introduce unnecessary dependencies.
- Prefer simple, maintainable solutions.

## Sudoku Rules

- The board must contain 9 rows and 9 columns.
- Each row must contain numbers 1-9 without duplicates.
- Each column must contain numbers 1-9 without duplicates.
- Each 3x3 box must contain numbers 1-9 without duplicates.
- Every generated puzzle must have exactly one valid solution.
- Prefilled cells must remain locked.

## Required Features

Implement:

1. Easy, Medium and Hard difficulty levels.
2. Difficulty must control the number of prefilled cells.
3. Unique-solution puzzle generation.
4. Immediate feedback for invalid entries.
5. Check button for incorrect entries.
6. Hint button that fills one correct empty cell.
7. Hint-filled cells must become locked.
8. Completion message when the puzzle is solved.
9. Timer.
10. Top 10 leaderboard.
11. Store leaderboard data in browser localStorage.
12. Store player name, completion time, difficulty and hints.
13. Dark/light mode toggle.
14. Responsive desktop and mobile layout.
15. Alternating visual styling for 3x3 Sudoku boxes.
16. Accessible and readable controls.

## Testing

Before refactoring, establish a testing framework and confirm the existing
application passes its baseline tests.

Run tests after every significant refactor or feature.

Do not remove or weaken existing tests simply because they fail.

Fix the implementation or update tests only when the expected behavior
has intentionally changed.

## GitHub Copilot Usage

Use Copilot to:

- Understand existing code.
- Plan refactoring.
- Generate tests.
- Implement features.
- Explain unfamiliar code.
- Review implementation.
- Find bugs.

Do not blindly accept Copilot suggestions. Review generated code before
accepting it.

## Safety and Reliability

Do not change unrelated functionality.

Do not overwrite working functionality without first understanding it.

When a requirement is ambiguous, explain the assumption before
implementing it.

After each major change:

1. Run the tests.
2. Run the Flask application.
3. Verify the affected feature manually.
4. Check that existing features still work.

## Project Documentation

Keep README.md updated with:

- Project description
- Installation instructions
- How to run the application
- How to run tests
- Implemented features
- Technologies used

## Project Screenshots

Maintain a `Screenshots` directory containing screenshots showing
important GitHub Copilot interactions, including:

- Testing framework setup
- Unique solution implementation
- Top 10 leaderboard/localStorage
- 3x3 grid styling
- Other major feature implementations
- At least one example where a Copilot suggestion was evaluated,
  rejected or modified

Use descriptive filenames.