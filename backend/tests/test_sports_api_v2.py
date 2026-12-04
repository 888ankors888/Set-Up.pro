import sys
from pathlib import Path
import pytest
from fastapi import HTTPException
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sports_api import SportsInput, SportsPlan, check_access, validate_week


def inp(pv=None, **over):
    base = dict(age=30, level='regular', goal='strength', body_goal='maintain', days=[0, 2, 4], minutes=40, place='gym', equipment='Зал', restrictions='none', health_flag=False)
    base.update(over)
    if pv:
        base['profile_v2'] = pv
    return SportsInput(**base)


def pv(**o):
    b = {'directions': [{'id': 'cardio', 'level': 'middle', 'details': {}}], 'limits': ['none'], 'freq': 'f34'}
    b.update(o)
    return b


def plan(*sessions):
    return SportsPlan(summary='s', warnings=[], progression='p', sessions=[dict(weekday=d, title='t', kind=k, minutes=m, intensity=i, exercises=[]) for d, k, m, i in sessions])


def test_blocks_and_legacy():
    with pytest.raises(HTTPException):
        check_access(inp(pv(limits=['pregnancy'])))
    with pytest.raises(HTTPException):
        check_access(inp(restrictions='yes'))
    check_access(inp(pv(limits=['back']), restrictions='yes'))


def test_gentle_week_rules():
    p = inp(pv(limits=['joints']))
    validate_week(p, plan((0, 'walk', 30, 'light')))
    for bad in [plan((0, 'walk', 30, 'moderate')), plan((0, 'run', 30, 'light')), plan((0, 'walk', 45, 'light'))]:
        with pytest.raises(HTTPException):
            validate_week(p, bad)


def test_frequency_cap():
    p = inp(pv(freq='f12'))
    with pytest.raises(HTTPException):
        validate_week(p, plan((0, 'walk', 30, 'light'), (2, 'walk', 30, 'light'), (4, 'walk', 30, 'light')))
