import pytest

from mission import mission_time, flight_phase, clocks_agree


def test_mission_time_normal():
    assert mission_time(100, 90) == 10


@pytest.mark.parametrize(
    ("t", "expected"),
    [
        (-1, "PRELAUNCH"),
        (0, "ASCENT"),
        (14, "ASCENT"),
        (15, "COAST"),
        (29, "COAST"),
        (30, "ORBIT"),
    ],
)
def test_flight_phase_boundaries(t, expected):
    assert flight_phase(t) == expected


def test_flight_phase_invalid():
    with pytest.raises(TypeError):
        flight_phase("ten")


@pytest.mark.parametrize(
    ("capsule", "rocket", "expected"),
    [
        (10, 11, True),
        (10, 12, False),
        (670, 10, False),
    ],
)
def test_clocks_agree(capsule, rocket, expected):
    assert clocks_agree(capsule, rocket) is expected
