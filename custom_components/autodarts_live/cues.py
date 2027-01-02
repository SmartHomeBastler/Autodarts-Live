"""Pure transitions on validated Chrome snapshots. No light calls here."""

import re

EVENTS = "start change single double triple bull centre miss bust score minimum same bulls checkout high fish nine leg_won set_won match_won end gotcha killer out closed marks shanghai halved".split()


def at(obj, key, i, default=None):
    a = obj.get(key)
    return a[i] if isinstance(a, list) and 0 <= i < len(a) else default


def killer(d, i):
    st = d["variantState"]
    lives = at(st, "lives", i)
    goal = d["variantSettings"].get("livesRequired", 3)
    return (
        not at(st, "eliminated", i)
        and type(lives) in (float, int)
        and type(goal) in (float, int)
        and lives >= goal > 0
    )


def detect(old, d, events):
    mid = d["match_id"]
    if not mid:
        return
    if old.get("match_id") != mid:
        if d["playing"] and d["round"] in (0, 1) and not d["dart_count"]:
            yield "start", 0, None
        return
    if not old or old["mode"] != d["mode"]:
        return
    for event, _, winner in events:
        if event == "match_ended":
            yield "end", 0, None
            if winner:
                yield "match_won", 0, None
        else:
            yield event, 0, None
    if (old["leg"], old["set"]) != (d["leg"], d["set"]):
        return
    if old["active"] and d["active"] and old["active_index"] != d["active_index"]:
        yield "change", 0, None
    count = d["dart_count"]
    turn = d["turn"]
    if d["bust"] and (not old["bust"] or old["turn_id"] != d["turn_id"]):
        yield "bust", 0, None
    if not count or not d["thrower"]:
        return
    changed = any(
        old[k] != d[k] for k in ("turn_id", "thrower", "round", "dart_count", "throws")
    )
    darts = [(d[f"dart{i+1}"] or "").upper() for i in range(count)]
    if changed:
        last = darts[-1]
        hit = re.fullmatch(r"([SDT])([1-9]|1[0-9]|20)", last)
        if hit:
            yield {"S": "single", "D": "double", "T": "triple"}[hit[1]], int(
                hit[2]
            ), None
        elif last in ("25", "S25", "SB", "BULL"):
            yield "bull", 25, None
        elif last in ("50", "D25", "DB", "BULLSEYE"):
            yield "centre", 50, None
        elif last in ("MISS", "0", "M", "S0", "OUT") or re.fullmatch(r"M\d+", last):
            yield "miss", 0, None
        if count == 3 and not d["bust"]:
            if turn is not None:
                yield "score", turn, None
                yield "minimum", turn, None
            if len(set(darts)) == 1 and hit:
                yield "same", 0, None
            if all(x in ("D25", "DB", "50", "BULLSEYE") for x in darts):
                yield "bulls", 0, None
            if d["mode"] == "Cricket" and all(
                re.fullmatch("T(1[5-9]|20)", x) for x in darts
            ):
                yield "marks", 0, None
    if d["mode"] == "X01" and d["leg_winner"] and not old["leg_finished"]:
        yield "checkout", turn, None
        if turn and turn >= 100:
            yield "high", turn, None
        if turn == 170:
            yield "fish", turn, None
        if d["base"] == 501 and d["round"] == 3 and count == 3:
            yield "nine", 9, None
    for k in ("shanghai", "halved"):
        if d[k] and (changed or not old[k]):
            yield k, 0, None
    before = {p["index"]: (i, p) for i, p in enumerate(old["players"])}
    for i, p in enumerate(d["players"]):
        idx = p["index"]
        if idx not in before:
            continue
        j, prev = before[idx]
        if (
            d["mode"] == "Gotcha"
            and p["name"] != d["thrower"]
            and p["points"] == 0
            and (prev["points"] or 0) > 0
            and not d["bust"]
        ):
            if any(
                q["name"] == d["thrower"] and q["points"] == prev["points"]
                for q in d["players"]
            ):
                yield "gotcha", prev["points"], idx
        a, b = old["variantState"], d["variantState"]
        if d["mode"] == "Killer":
            if killer(d, i) and not killer(old, j):
                yield "killer", 0, idx
            if at(b, "eliminated", i) and not at(a, "eliminated", j):
                yield "out", 0, idx
        if d["mode"] == "Cricket":
            for k in ("15", "16", "17", "18", "19", "20", "25"):
                x, y = [
                    (
                        at(s["segments"], k, n)
                        if isinstance(s.get("segments"), dict)
                        else None
                    )
                    for s, n in ((a, j), (b, i))
                ]
                if isinstance(x, int) and isinstance(y, int) and x < 3 <= y:
                    yield "closed", int(k), idx
