def mission_time(now, liftoff):
    """Return elapsed mission time from liftoff."""
    return now - liftoff


def flight_phase(t):
    """Return the mission flight phase for a given mission time."""
    if isinstance(t, bool) or not isinstance(t, (int, float)):
        raise TypeError("t must be a number")
    if t < 0:
        return "PRELAUNCH"
    if t < 15:
        return "ASCENT"
    if t < 30:
        return "COAST"
    return "ORBIT"


def clocks_agree(capsule, rocket):
    """Return whether the capsule and rocket clocks differ by one or less."""
    return abs(capsule - rocket) <= 1
