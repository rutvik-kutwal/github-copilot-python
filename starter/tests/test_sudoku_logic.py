import sudoku_logic


def assert_valid_solution(board):
    expected = set(range(1, sudoku_logic.SIZE + 1))

    assert len(board) == sudoku_logic.SIZE
    assert all(len(row) == sudoku_logic.SIZE for row in board)

    for row in board:
        assert set(row) == expected

    for col in range(sudoku_logic.SIZE):
        assert {board[row][col] for row in range(sudoku_logic.SIZE)} == expected

    for box_row in range(0, sudoku_logic.SIZE, 3):
        for box_col in range(0, sudoku_logic.SIZE, 3):
            values = {
                board[row][col]
                for row in range(box_row, box_row + 3)
                for col in range(box_col, box_col + 3)
            }
            assert values == expected


def test_create_empty_board_has_correct_dimensions_and_values():
    board = sudoku_logic.create_empty_board()

    assert len(board) == 9
    assert all(len(row) == 9 for row in board)
    assert all(cell == sudoku_logic.EMPTY for row in board for cell in row)


def test_deep_copy_does_not_share_nested_lists():
    original = [[1, 2], [3, 4]]

    copied = sudoku_logic.deep_copy(original)
    copied[0][0] = 99

    assert original == [[1, 2], [3, 4]]


def test_is_safe_rejects_duplicates_in_row_column_and_box():
    board = sudoku_logic.create_empty_board()
    board[0][0] = 5

    assert not sudoku_logic.is_safe(board, 0, 4, 5)
    assert not sudoku_logic.is_safe(board, 4, 0, 5)
    assert not sudoku_logic.is_safe(board, 2, 2, 5)


def test_is_safe_accepts_available_number():
    board = sudoku_logic.create_empty_board()

    assert sudoku_logic.is_safe(board, 4, 4, 7)


def test_fill_board_creates_valid_completed_solution():
    board = sudoku_logic.create_empty_board()

    assert sudoku_logic.fill_board(board)
    assert_valid_solution(board)


def test_generate_puzzle_returns_matching_board_and_valid_solution():
    puzzle, solution = sudoku_logic.generate_puzzle()

    assert len(puzzle) == 9
    assert len(solution) == 9
    assert all(len(row) == 9 for row in puzzle)
    assert all(len(row) == 9 for row in solution)
    assert_valid_solution(solution)

    for row in range(sudoku_logic.SIZE):
        for col in range(sudoku_logic.SIZE):
            if puzzle[row][col] != sudoku_logic.EMPTY:
                assert puzzle[row][col] == solution[row][col]


def test_count_solutions_is_limited_to_two():
    empty_board = sudoku_logic.create_empty_board()

    assert sudoku_logic.count_solutions(empty_board, limit=2) == 2


def test_count_solutions_finds_one_solution_for_completed_board():
    board = sudoku_logic.create_empty_board()
    assert sudoku_logic.fill_board(board)

    assert sudoku_logic.count_solutions(board, limit=2) == 1


def test_remove_cells_restores_removal_that_breaks_uniqueness():
    board = sudoku_logic.create_empty_board()
    assert sudoku_logic.fill_board(board)

    sudoku_logic.remove_cells(board, clues=81)

    assert sudoku_logic.count_solutions(board, limit=2) == 1


def test_generate_puzzle_can_return_fully_filled_board():
    puzzle, solution = sudoku_logic.generate_puzzle(clues=81)

    assert puzzle == solution
    assert_valid_solution(puzzle)
    assert sudoku_logic.count_solutions(puzzle, limit=2) == 1


def test_generate_puzzle_always_returns_exactly_one_solution():
    puzzle, solution = sudoku_logic.generate_puzzle(clues=35)

    assert_valid_solution(solution)
    assert sudoku_logic.count_solutions(puzzle, limit=2) == 1
    assert sum(cell != sudoku_logic.EMPTY for row in puzzle for cell in row) == 35


def test_generate_puzzle_with_zero_clues_returns_unique_when_possible():
    puzzle, solution = sudoku_logic.generate_puzzle(clues=0)

    assert_valid_solution(solution)
    assert sudoku_logic.count_solutions(puzzle, limit=2) == 1
