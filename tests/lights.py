"""Simulated Home Assistant calls. Run with Python and voluptuous."""

import sys, types, asyncio
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, Mock

pkg = types.ModuleType("ad")
pkg.__path__ = ["custom_components/autodarts_live"]
sys.modules["ad"] = pkg
for path in [
    "homeassistant",
    "homeassistant.components",
    "homeassistant.helpers",
    "homeassistant.helpers.storage",
    "homeassistant.helpers.state",
]:
    sys.modules[path] = types.ModuleType(path)
sys.modules["homeassistant.helpers"].entity_registry = NS()
sys.modules["homeassistant.helpers.storage"].Store = Mock()
restore = AsyncMock()
sys.modules["homeassistant.helpers.state"].async_reproduce_state = restore
sys.modules["homeassistant.components"].websocket_api = NS(
    websocket_command=lambda s: lambda f: f,
    require_admin=lambda f: f,
    async_response=lambda f: f,
)
from ad.lighting import Engine, validate, FX, frame, detect, matches

rule26 = {"event": "twentysix"}
assert matches(rule26, "score", 26, "Gotcha")
assert not matches(rule26, "score", 26, "Cricket")
assert not matches(rule26, "minimum", 26, "X01")
assert not matches(rule26, "score", 25, "X01")
interval = {"event": "points", "op": "between", "value": 100, "upper": 139, "modes": ["X01"]}
assert not matches(interval, "score", 120, "Gotcha")
assert [n for n in range(181) if matches(interval, "score", n, "X01")] == list(range(100, 140))



def snapshot(points, hit):
    return dict(
        mode="Gotcha",
        match_id="a",
        leg=1,
        set=1,
        active="A",
        active_index=0,
        turn_id="t",
        round=2,
        thrower="A",
        dart_count=1,
        throws=hit,
        dart1=hit,
        turn=20,
        players=[
            dict(name="A", index=0, points=40),
            dict(name="B", index=1, points=points),
        ],
        bust=False,
        shanghai=False,
        halved=False,
        variantState={},
    )


async def test():
    light = NS(
        entity_id="light.ring",
        state="on",
        attributes={"supported_color_modes": ["rgb"]},
    )
    hass = NS(
        services=NS(async_call=AsyncMock()),
        states=NS(get=lambda k: light),
        bus=NS(async_fire=Mock()),
    )
    e = Engine(hass, "demo", {})
    r = validate(
        hass,
        dict(
            event="gotcha",
            fx="color",
            value=0,
            enabled=True,
            lights=["light.ring"],
            duration=1,
            speed=3,
            brightness=75,
            colors=["#ff0000", "#00ff00"],
            after="restore",
            preset="",
            option="",
        ),
    )
    e.rules = [r]
    e.start = Mock()
    a, b = snapshot(40, "S10"), snapshot(0, "S20")
    e.process(a, b, [])
    assert b["cue"]["items"] == [("gotcha", 40, 1)]
    e.process(a, b, [])
    e.process(b, b, [])
    e.start.assert_called_once()
    a.update(mode="X01", leg_finished=False)
    b.update(
        mode="X01",
        dart1="T20",
        dart2="T20",
        dart3="T20",
        dart_count=3,
        turn=180,
        leg_winner=None,
    )
    e.rules = [
        dict(r, event="score", value=180),
        dict(r, event="minimum", value=100),
        dict(r, event="triple"),
    ]
    e.process(a, b, [])
    assert e.start.call_args.args[1]["event"] == "score"
    assert len(FX) == 18
    for f in FX:
        for i in range(10):
            color, y = frame(f, i, i / 10, [0, 0, 0], [255, 255, 255], 0, 2)
            assert 0 <= y <= 1 and len(color) == 3
    for after in ["keep", "off", "restore"]:
        await e.play(light, dict(r, after=after))
    assert hass.services.async_call.await_count == 4
    restore.assert_awaited_once_with(hass, light)
    print("Lighting OK")


asyncio.run(test())
