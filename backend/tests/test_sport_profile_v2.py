import sys
from pathlib import Path
import pytest
from fastapi import HTTPException
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from day_training_api import DayTrainingInput, DayTrainingPlan, daily_budget, validate_day_plan
from sport_profile_v2 import SportProfileV2, prompt_addon, weekly_cap


def profile(**over):
    base = {'directions': [{'id': 'strength', 'level': 'novice', 'details': {'style': ['fullbody']}}], 'goal': 'tone', 'places': ['gym'], 'minutes': 30, 'limits': ['none'], 'freq': 'f34', 'time': 'evening', 'event': None, 'recovery': [], 'motivation': [], 'tone': 'soft', 'barriers': [], 'tryNew': 'yes'}
    base.update(over)
    return base


def payload(pv=None, **over):
    base = dict(date='2026-12-09', age=30, level='regular', goal='muscle', body_goal='maintain', restrictions='none', health_flag=False, injury='no', cardio='no', limitations=False,
                minutes=45, profile_minutes=45, place='gym', equipment='Зал', kinds=['strength'], groups=[], intensity='moderate', wellbeing='ready', existing_minutes=0, strength_dates=[], active_dates=[])
    base.update(over)
    if pv is not None:
        base['profile_v2'] = pv
    return DayTrainingInput(**base)


def plan(intensity='light', kind='walk', minutes=20):
    act = {'kind': kind, 'name': 'Занятие', 'minutes': minutes}
    if kind == 'strength':
        act['muscleGroup'] = 'chest'
    return DayTrainingPlan(date='2026-12-09', summary='ok', intensity=intensity, warnings=[], activities=[act])


@pytest.mark.parametrize('limit', ['heart', 'pregnancy'])
def test_hard_blocks_return_409(limit):
    with pytest.raises(HTTPException) as e:
        daily_budget(payload(profile(limits=[limit])))
    assert e.value.status_code == 409


def test_legacy_restrictions_still_block_without_profile():
    with pytest.raises(HTTPException):
        daily_budget(payload(restrictions='yes'))


def test_back_and_knees_do_not_block_but_are_gentle():
    p = payload(profile(limits=['back', 'joints']), restrictions='yes')
    remaining = daily_budget(p)
    assert remaining == 40
    with pytest.raises(HTTPException):
        validate_day_plan(p, plan('moderate'), remaining)
    with pytest.raises(HTTPException):
        validate_day_plan(p, plan('light', 'run'), remaining)
    validate_day_plan(p, plan('light', 'walk'), remaining)


def test_time_barrier_and_frequency_caps():
    assert daily_budget(payload(profile(barriers=['time']))) == 20
    pv = SportProfileV2(**profile(freq='f12'))
    assert weekly_cap(pv, 'regular') == 2 and weekly_cap(pv, 'beginner') == 2 and weekly_cap(None, 'beginner') == 3
    active = ['2026-12-07', '2026-12-08']
    with pytest.raises(HTTPException):
        daily_budget(payload(profile(freq='f12'), active_dates=active))


def test_prompt_tone_and_gentle_text():
    assert 'tone' in prompt_addon(SportProfileV2(**profile()))
    assert 'щадящий' in prompt_addon(SportProfileV2(**profile(limits=['back']))).lower()
    assert prompt_addon(None) == ''


def test_unknown_profile_fields_rejected():
    with pytest.raises(Exception):
        SportProfileV2(**profile(hacker='x'))
