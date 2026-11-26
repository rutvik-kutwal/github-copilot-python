import copy
import random

SIZE = 9
EMPTY = 0

def deep_copy(board):
    return copy.deepcopy(board)

def create_empty_board():
    return [[EMPTY for _ in range(SIZE)] for _ in range(SIZE)]

def is_safe(board, row, col, num):
    # Check row and column
    for x in range(SIZE):
        if board[row][x] == num or board[x][col] == num:
            return False
    # Check 3x3 box
    start_row = row - row % 3
    start_col = col - col % 3
    for i in range(3):
        for j in range(3):
            if board[start_row + i][start_col + j] == num:
                return False
    return True

def fill_board(board):
    for row in range(SIZE):
        for col in range(SIZE):
            if board[row][col] == EMPTY:
                possible = list(range(1, SIZE + 1))
                random.shuffle(possible)
                for candidate in possible:
                    if is_safe(board, row, col, candidate):
                        board[row][col] = candidate
                        if fill_board(board):
                            return True
                        board[row][col] = EMPTY
                return False
    return True

def count_solutions(board, limit=2):
    if limit < 1:
        return 0

    board_copy = deep_copy(board)
    solution_count = 0

    def search():
        nonlocal solution_count

        empty_cells = []
        for row in range(SIZE):
            for col in range(SIZE):
                if board_copy[row][col] != EMPTY:
                    continue

                candidates = [
                    candidate
                    for candidate in range(1, SIZE + 1)
                    if is_safe(board_copy, row, col, candidate)
                ]
                if not candidates:
                    return
                empty_cells.append((len(candidates), row, col, candidates))

        if not empty_cells:
            solution_count += 1
            return

        _, row, col, candidates = min(empty_cells, key=lambda cell: cell[0])
        for candidate in candidates:
            board_copy[row][col] = candidate
            search()
            board_copy[row][col] = EMPTY

            if solution_count >= limit:
                return

    search()
    return solution_count


def remove_cells(board, clues):
    target_clues = max(0, min(SIZE * SIZE, int(clues)))
    positions = [
        (row, col)
        for row in range(SIZE)
        for col in range(SIZE)
    ]
    random.shuffle(positions)

    current_clues = SIZE * SIZE
    for row, col in positions:
        if current_clues <= target_clues:
            break

        value = board[row][col]
        board[row][col] = EMPTY

        if count_solutions(board, limit=2) == 1:
            current_clues -= 1
        else:
            board[row][col] = value

def generate_puzzle(clues=35):
    board = create_empty_board()
    fill_board(board)
    solution = deep_copy(board)
    remove_cells(board, clues)
    puzzle = deep_copy(board)
    return puzzle, solution

def difficulty_to_clue(difficulty):
    if difficulty == "easy":
        return random.randint(36, 45)
    elif difficulty == "medium":
        return random.randint(27, 35)
    elif difficulty == "hard":
        return random.randint(18, 26)
    else:
        raise ValueError("Difficulty must be 'easy', 'medium', or 'hard'.")

def generate_puzzle_by_difficulty(difficulty):
    clues = difficulty_to_clue(difficulty)
    return generate_puzzle(clues)

def get_clues_for_difficulty(difficulty):
    clue_counts = {
        'easy': 40,
        'medium': 32,
        'hard': 24,
    }
    if not isinstance(difficulty, str):
        return 35
    return clue_counts.get(difficulty.lower(), 35)
