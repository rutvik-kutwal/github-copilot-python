import pytest

import app
import sudoku_logic


@pytest.fixture(autouse=True)
def reset_game_state():
    app.CURRENT['puzzle'] = None
    app.CURRENT['solution'] = None


@pytest.fixture
def client():
    app.app.config.update(TESTING=True)
    return app.app.test_client()


def test_index_returns_sudoku_page(client):
    response = client.get('/')

    assert response.status_code == 200
    assert b'id="sudoku-board"' in response.data
    assert b'id="check-solution"' in response.data


def test_new_game_returns_nine_by_nine_puzzle(client):
    response = client.get('/new')

    assert response.status_code == 200
    payload = response.get_json()
    puzzle = payload['puzzle']

    assert len(puzzle) == 9
    assert all(len(row) == 9 for row in puzzle)
    assert app.CURRENT['puzzle'] == puzzle
    assert app.CURRENT['solution'] is not None
    assert sudoku_logic.count_solutions(puzzle, limit=2) == 1


def test_new_game_honors_clue_parameter(client):
    response = client.get('/new?clues=81')

    assert response.status_code == 200
    puzzle = response.get_json()['puzzle']
    assert puzzle == app.CURRENT['solution']
    assert sudoku_logic.count_solutions(puzzle, limit=2) == 1


def test_check_before_game_returns_error(client):
    response = client.post('/check', json={'board': [[0] * 9 for _ in range(9)]})

    assert response.status_code == 400
    assert response.get_json() == {'error': 'No game in progress'}


def test_check_reports_correct_solution(client):
    solution = [[(row * 9 + col) % 9 + 1 for col in range(9)] for row in range(9)]
    app.CURRENT['solution'] = solution

    response = client.post('/check', json={'board': solution})

    assert response.status_code == 200
    assert response.get_json() == {'incorrect': []}


def test_check_reports_incorrect_cells(client):
    solution = [[(row * 9 + col) % 9 + 1 for col in range(9)] for row in range(9)]
    board = [row[:] for row in solution]
    board[0][0] = solution[0][0] % 9 + 1
    board[8][8] = solution[8][8] % 9 + 1
    app.CURRENT['solution'] = solution

    response = client.post('/check', json={'board': board})

    assert response.status_code == 200
    assert response.get_json() == {
        'incorrect': [[0, 0], [8, 8]]
    }
