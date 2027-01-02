"""Per-board rules, shared per-light arbitration, admin-only editing."""

import asyncio
import colorsys
import logging
import math
import random
import re
import time
import voluptuous as vol
from homeassistant.components import websocket_api as ws
from homeassistant.helpers.storage import Store
from homeassistant.helpers.state import async_reproduce_state
from homeassistant.helpers import entity_registry as er
from .cues import detect, EVENTS

KEY = "autodarts_live_lighting"
LOG = logging.getLogger(__name__)
FX = "color blink flash pulse heart strobe fade two rainbow wave confetti chase sparkle police fire storm lamp preset".split()
MODES = ("X01", "Gotcha", "Cricket", "Killer", "Shanghai", "Bermuda")
RULE = vol.Schema(
    {
        "event": vol.In([*EVENTS, "points", "twentysix"]),
        vol.Optional("modes"): vol.All([vol.In(MODES)], vol.Length(max=6)),
        vol.Optional("op"): vol.In(["eq", "gt", "ge", "lt", "le", "between"]),
        vol.Optional("upper"): vol.All(int, vol.Range(0, 180)),
        "fx": vol.In(FX),
        "enabled": bool,
        "value": vol.All(int, vol.Range(0, 180)),
        "brightness": vol.All(int, vol.Range(0, 100)),
        "duration": vol.All(int, vol.Range(1, 60)),
        "speed": vol.All(int, vol.Range(1, 5)),
        "after": vol.In(["restore", "keep", "off"]),
        "colors": vol.All([vol.Match("^#[a-fA-F0-9]{6}$")], vol.Length(min=2, max=2)),
        "lights": vol.All(
            [vol.Match(r"^light\.[a-z0-9_]+$")], vol.Length(min=1, max=64)
        ),
        "option": vol.All(str, vol.Length(max=255)),
        "preset": str,
    },
    required=True,
)


def matches(rule, event, val, mode):
    if rule.get("modes") and mode not in rule["modes"]:
        return False
    kind = rule["event"]
    if kind not in ("points", "twentysix"):
        return kind == event
    if event != "score" or mode not in ("X01", "Gotcha") or val is None:
        return False
    if kind == "twentysix":
        return val == 26
    v = rule["value"]
    return {
        "eq": val == v, "gt": val > v, "ge": val >= v,
        "lt": val < v, "le": val <= v,
        "between": v <= val <= rule.get("upper", 180),
    }[rule.get("op", "eq")]


def frame(f, i, fraction, a, b, j, n):
    level = 1
    if f in ("blink", "strobe"):
        level = int(i % 2 == 0)
    if f == "flash":
        level = int(i == 0)
    if f == "pulse":
        level = 0.55 + 0.45 * math.cos(i * math.pi / 4)
    if f == "heart":
        level = [1, 0.2, 0.85, 0.1, 0.1, 0.1, 0.1][i % 7]
    if f == "fade":
        level = 1 - fraction
    if f == "two" and i % 2:
        a = b
    if f in ("rainbow", "wave", "confetti"):
        hue = (
            random.random()
            if f == "confetti"
            else i / 12 + (j / n if f == "wave" else 0)
        )
        a = [round(255 * x) for x in colorsys.hsv_to_rgb(hue % 1, 1, 1)]
    if f == "chase":
        level = int(i % n == j)
    if f == "sparkle":
        level = random.choice([0.08, 0.12, 1])
    if f == "police":
        a = [255, 0, 0] if (i + j) % 2 else [0, 50, 255]
    if f == "fire":
        a = [255, random.randint(30, 120), 0]
    if f == "storm":
        a, level = [185, 220, 255], random.choice([0.1, 0.1, 0.1, 1])
    return a, level


class Engine:
    def __init__(self, hass, key, jobs):
        self.hass, self.key, self.jobs = hass, key, jobs
        self.store = Store(hass, 1, KEY + "." + key)
        self.seen = {}
        self.lock = asyncio.Lock()

    def process(self, old, d, events):
        cues = []
        for event, val, idx in detect(old, d, events):
            identity = (d["match_id"], d["set"], d["leg"], event, idx)
            if event not in (
                "leg_won",
                "set_won",
                "match_won",
                "end",
                "checkout",
                "high",
                "fish",
                "nine",
                "start",
            ):
                identity += (
                    d["turn_id"],
                    d["round"],
                    d["thrower"],
                    d["dart_count"],
                    val,
                    d["active_index"] if event == "change" else None,
                )
            if identity in self.seen:
                continue
            self.seen[identity] = None
            if len(self.seen) > 512:
                del self.seen[next(iter(self.seen))]
            cues.append((event, val, idx))
            self.hass.bus.async_fire(
                "autodarts_live_cue",
                dict(
                    entry_id=self.key,
                    event=event,
                    value=val,
                    index=idx,
                    match_id=d["match_id"],
                    thrower=d["thrower"],
                ),
            )
        d["cue"] = old.get("cue") if old.get("match_id") == d["match_id"] else None
        visual = [x for x in cues if x[0] in ("gotcha", "killer")]
        if visual:
            d["cue"] = {"time": time.time(), "items": visual}
        choices = {}
        for event, val, _ in cues:
            for rule in self.rules:
                if not rule["enabled"] or not matches(rule, event, val, d["mode"]):
                    continue
                v = rule["value"]
                if event == "minimum" and val < v or rule["event"] == "score" and val != v:
                    continue
                if event in ("single", "triple", "double") and v and v != val:
                    continue
                rank = {
                    "change": 1,
                    "minimum": 200 + v,
                    "score": 400,
                    "bust": 500,
                    "checkout": 510,
                    "leg_won": 520,
                    "set_won": 530,
                    "match_won": 540,
                    "high": 550,
                    "fish": 560,
                    "nine": 570,
                    "end": 2,
                    "gotcha": 480,
                    "killer": 480,
                    "marks": 480,
                    "bulls": 480,
                }.get(event, 100)
                if rule["event"] == "points":
                    op = rule.get("op", "eq")
                    if op in ("gt", "ge"):
                        rank = 200 + v + int(op == "gt")
                    elif op in ("lt", "le"):
                        rank = 380 - v + int(op == "lt")
                    elif op == "between":
                        rank = 390
                for light in rule["lights"]:
                    if light not in choices or rank > choices[light][0]:
                        choices[light] = (rank, rule)
        for light, (rank, rule) in choices.items():
            self.start(light, rule, rank)

    def start(self, light, r, rank):
        # One owner until restoration finishes. Never snapshot an effect frame.
        if light in self.jobs:
            return False
        state = self.hass.states.get(light)
        if r["fx"] == "preset":
            try:
                validate(self.hass, r)
            except (ValueError, vol.Invalid, KeyError, AttributeError):
                return False
        if not state or state.state not in ("on", "off"):
            return False

        async def run():
            await self.play(state, r)

        task = self.hass.async_create_background_task(run(), "Autodarts " + light)
        self.jobs[light] = (self, task, rank)
        task.add_done_callback(
            lambda t: (
                self.jobs.pop(light, None)
                if self.jobs.get(light, (None, None))[1] is t
                else None
            )
        )
        return True

    async def close(self):
        tasks = [t for owner, t, _ in self.jobs.values() if owner is self]
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        self.hass.data[KEY]["boards"].pop(self.key, None)

    async def play(self, state, r):
        light = state.entity_id
        attrs = state.attributes
        modes = set(attrs.get("supported_color_modes") or [])
        f = r["fx"]
        j = r["lights"].index(light)
        colors = [[int(c[k : k + 2], 16) for k in (1, 3, 5)] for c in r["colors"]]

        async def send(on, **data):
            await self.hass.services.async_call(
                "light",
                "turn_on" if on else "turn_off",
                {"entity_id": light, **(data if on else {})},
                blocking=True,
            )

        prev = None
        failed = True
        start = time.monotonic()
        try:
            if f == "preset":
                prev = self.hass.states.get(r["preset"])
                await self.hass.services.async_call(
                    "select",
                    "select_option",
                    {"entity_id": r["preset"], "option": r["option"]},
                    blocking=True,
                )
            i = 0
            while (elapsed := time.monotonic() - start) < r["duration"]:
                color, level = frame(
                    f, i, elapsed / r["duration"], *colors, j, len(r["lights"])
                )
                data = {}
                if modes - {"onoff", "unknown"}:
                    data["brightness_pct"] = round(r["brightness"] * level)
                if f == "lamp":
                    data["effect"] = r["option"]
                elif f != "preset" and modes.intersection(
                    {"hs", "rgb", "rgbw", "rgbww", "xy"}
                ):
                    data["rgb_color"] = color
                if f != "preset" or data:
                    await send(bool(round(level * r["brightness"])), **data)
                i += 1
                left = max(0, r["duration"] - (time.monotonic() - start))
                speed = 2 if f in ("blink", "two") else r["speed"]
                delay = 0.25 if f == "strobe" else 1.25 / speed
                await asyncio.sleep(
                    left
                    if f in ("color", "lamp", "preset") or f == "flash" and i > 1
                    else min(delay, left)
                )
            if f == "fade":
                await send(False)
            failed = False
        except Exception:
            LOG.exception("Autodarts effect failed for %s", light)
        finally:
            if failed or r["after"] == "restore":
                if prev and prev.state in prev.attributes.get("options", []):
                    await async_reproduce_state(self.hass, prev)
                await async_reproduce_state(self.hass, state)
            elif r["after"] == "off":
                await send(False)


def validate(hass, r):
    r = RULE(r)
    if r["event"] == "points" and r.get("op") == "between":
        if r.get("upper", -1) < r["value"]:
            raise ValueError("Die Obergrenze muss mindestens dem ersten Wert entsprechen.")
    if r["event"] in ("points", "twentysix") and set(r.get("modes", [])) - {"X01", "Gotcha"}:
        raise ValueError("Für Punkte bitte X01 oder Gotcha wählen.")
    if r["event"] in ("single", "triple", "double") and r["value"] > 20:
        raise ValueError("Bitte ein Feld von 1 bis 20 oder 0 für alle wählen.")
    if r["fx"] == "chase" and len(set(r["lights"])) < 2:
        raise ValueError("Für Lauflicht mindestens zwei Lampen auswählen.")
    for light in r["lights"]:
        s = hass.states.get(light)
        if not s:
            raise ValueError("Lampe fehlt")
        if r["fx"] == "lamp" and r["option"] not in (
            s.attributes.get("effect_list") or []
        ):
            raise ValueError("Lampeneffekt nicht verfügbar")
        if r["fx"] == "preset":
            reg = er.async_get(hass)
            e = reg.async_get(r["preset"])
            l = reg.async_get(light)
            if not (
                e
                and l
                and e.platform == "wled"
                and e.domain == "select"
                and e.device_id
                and e.device_id == l.device_id
                and "preset" in (e.translation_key or e.entity_id)
                and r["option"] in hass.states.get(e.entity_id).attributes["options"]
            ):
                raise ValueError(
                    "WLED-Preset und Lampe müssen zum selben Gerät gehören."
                )
    return r


@ws.websocket_command(
    {
        vol.Required("type"): "autodarts_live/lights",
        vol.Required("board"): str,
        vol.Required("action"): vol.In(["get", "save", "test"]),
        vol.Optional("rules"): [dict],
    }
)
@ws.require_admin
@ws.async_response
async def lights(hass, connection, msg):
    engine = hass.data[KEY]["boards"].get(msg["board"])
    if not engine:
        connection.send_error(msg["id"], "missing", "Board nicht verfügbar")
        return
    try:
        async with engine.lock:
            if msg["action"] != "get":
                rules = vol.All([RULE], vol.Length(max=128))(msg["rules"])
                for rule in rules:
                    if rule["enabled"] or msg["action"] == "test":
                        validate(hass, rule)
                if msg["action"] == "test":
                    r = rules[0]
                    if any(
                        l in engine.jobs
                        or hass.states.get(l).state not in ("on", "off")
                        for l in r["lights"]
                    ):
                        raise ValueError("Lampe belegt oder nicht erreichbar")
                    for light in set(r["lights"]):
                        engine.start(light, r, 0)
                else:
                    await engine.store.async_save({"rules": rules})
                    engine.rules = rules
            connection.send_result(msg["id"], engine.rules)
    except (ValueError, vol.Invalid, KeyError, AttributeError, IndexError) as exc:
        connection.send_error(msg["id"], "invalid", str(exc))


async def setup(hass, entry):
    if KEY not in hass.data:
        hass.data[KEY] = {"boards": {}, "jobs": {}}
        ws.async_register_command(hass, lights)
    group = hass.data[KEY]
    engine = Engine(hass, entry.entry_id, group["jobs"])
    engine.rules = ((await engine.store.async_load()) or {}).get("rules", [])
    group["boards"][entry.entry_id] = engine
    return engine
