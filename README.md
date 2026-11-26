# Sudoku Game written in Python Flask

A complete Sudoku game built with Flask and browser-based HTML, CSS, and JavaScript. The application generates unique-solution puzzles, supports multiple difficulty levels, and includes interactive gameplay features and a persistent local leaderboard.

## Implemented Features

- Flask-based Sudoku game and JSON puzzle routes
- Unique-solution puzzle generation
- Easy, Medium, and Hard difficulty levels
- 40 clues for Easy, 32 clues for Medium, and 24 clues for Hard
- Immediate visual feedback for invalid row, column, and 3×3 box entries
- Check Solution button for validating the complete board
- Hint button that fills one correct empty cell
- Hint-filled cells become locked and uneditable
- Timer that starts with a new puzzle and stops upon successful completion
- Congratulations/completion message with elapsed time
- Top 10 leaderboard stored in browser `localStorage`
- Player name, completion time, difficulty, and hints-used fields in leaderboard entries
- Dark and light display modes
- Responsive desktop, tablet, and mobile layout
- Alternating subtle styling for 3×3 Sudoku boxes
- Automated pytest coverage for Sudoku logic and Flask behavior

## Technologies Used

- Python 3
- Flask
- pytest
- HTML5
- CSS3
- JavaScript
- Browser `localStorage`

## Project Structure

```text
starter/
├── app.py              # Flask routes and in-memory game state
├── sudoku_logic.py     # Board generation, validation support, and solution counting
├── requirements.txt    # Runtime Python dependencies
├── requirements-dev.txt # Test dependencies
├── pytest.ini          # pytest configuration
├── templates/
│   └── index.html      # Sudoku page markup
├── static/
│   ├── main.js         # Browser gameplay, timer, hints, theme, and leaderboard
│   └── styles.css      # Board, controls, responsive, and theme styling
└── tests/
    ├── test_app.py
    └── test_sudoku_logic.py
```

## Getting Started

### Dependencies

- Python 3
- A modern web browser such as Chrome, Firefox, or Edge

### Installation

1. Fork this repository to your GitHub account.

2. Clone your forked repository to your local machine.

3. Open a terminal and navigate to the project directory:

```bash
cd github-copilot-python/starter
```

4. Create a Python virtual environment:

```bash
python -m venv .venv
```

5. Activate the virtual environment.

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

6. Install the runtime dependencies:

```bash
pip install -r requirements.txt
```

The Flask application uses port 5000 by default.

## Running the Application

From the `starter` directory, run:

```bash
python app.py
```

Then open http://127.0.0.1:5000 in a browser.

## Running Tests

Install the development dependencies:

```bash
pip install -r requirements-dev.txt
```

Run the complete pytest suite from the `starter` directory:

```bash
python -m pytest
```

The tests verify Sudoku board and solution behavior, puzzle uniqueness, Flask routes, and existing application functionality.

## Gameplay

1. Select Easy, Medium, or Hard before starting a new puzzle.
2. Enter numbers from 1 through 9 in editable cells.
3. Invalid row, column, or 3×3 box entries receive immediate visual feedback.
4. Use Check Solution to compare the complete board with the correct solution.
5. Use Hint to fill one empty editable cell correctly and lock it.
6. Solve the puzzle before the timer stops.
7. Enter a player name after completion to add the result to the Top 10 leaderboard.

## GitHub Copilot

GitHub Copilot was used throughout the project to:

- Analyze the existing Flask Sudoku codebase.
- Set up automated tests.
- Refactor Sudoku generation and ensure unique solutions.
- Implement difficulty levels.
- Add timer, hints, validation, and leaderboard functionality.
- Improve responsive and accessible styling.
- Implement dark/light mode.
- Review and debug code changes.

All Copilot-generated suggestions were reviewed and tested before being accepted.
