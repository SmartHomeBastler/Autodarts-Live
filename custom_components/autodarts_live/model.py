def clean(m):
    if not isinstance(m, dict) or m.get("v") != 2:
        raise ValueError
    def label(s):
        if not isinstance(s, str) or len(s)>100:
            raise ValueError
        return s.strip()
    def num(x):
        if x is None or (type(x) in (float,int) and -100000 <= x <= 100000):
            return x
        raise ValueError
    players = m["players"]
    if not isinstance(players,list) or not 1 <= len(players) <= 32:
        raise ValueError
    if type(m["finished"]) is not bool or not isinstance(m["throws"],list) or len(m["throws"])>3:
        raise ValueError
    d={k:label(m[k]) for k in ("mode","board","out","kind")}
    d.update({k:num(m[k]) for k in ("round","leg","set","base","turn")})
    for key in ("gameFinished", "matchEnded", "matchTie", "shanghai", "bermudaHalved"):
        if type(m.get(key, False)) is not bool:
            raise ValueError
    d["match_id"] = label(m.get("matchId", ""))
    d["turn_id"] = label(m.get("turnId", ""))
    d["match_ended"] = m.get("matchEnded", False)
    d["tie"] = d["match_ended"] and m.get("matchTie", False)
    d["leg_finished"] = m.get("gameFinished", m["finished"])
    d["playing"] = not (m["finished"] or d["match_ended"])
    d["legs_target"] = num(m.get("legsTarget"))
    d["sets_target"] = num(m.get("setsTarget"))
    d["shanghai"] = d["mode"] == "Shanghai" and m.get("shanghai", False)
    d["halved"] = d["mode"] == "Bermuda" and m.get("bermudaHalved", False)
    target = m.get("target")
    if isinstance(target, dict):
        target = target.get("name", target.get("number"))
    d["target"] = label(target) if isinstance(target, str) else (
        num(target) if type(target) in (float, int) else None)
    for field in ("variantState", "variantSettings"):
        value = m.get(field) or {}
        if not isinstance(value, dict):
            raise ValueError
        d[field] = value
    d["bust"]=m.get("bust") is True
    d["count"]=len(players)
    d["players"]=[]
    for i,p in enumerate(players,1):
        row={"name":label(p["name"]), "remaining":num(p["remaining"]),
             "average":num(p["average"]), "checkout":num(p["checkout"]),
             "darts":num(p["darts"]), "guide":label(p["guide"])}
        index = p.get("index")
        if index is None:
            index = i - 1
        if type(index) is not int or not 0 <= index < 32:
            raise ValueError
        row.update(index=index, legs=num(p.get("legs")), sets=num(p.get("sets")),
                   mpr=num(p.get("mpr")), points=row["remaining"])
        d["players"].append(row)
        d.update({f"p{i}_{k}":v for k,v in row.items()})
    def player(i):
        return d["players"][i] if type(i) is int and 0<=i<len(players) else {}
    active=player(m["active"]) if d["playing"] else {}
    d["active"]=active.get("name")
    d["remaining"]=active.get("remaining")
    d["guide"]=active.get("guide") or None
    d["points"] = d["remaining"]
    d["active_index"] = active.get("index")
    d["leg_winner"] = (label(m.get("legWinner", "")) or
                       player(m.get("gameWinner")).get("name")) if d["leg_finished"] else None
    final = label(m.get("matchWinner", "")) if d["match_ended"] else ""
    d["winner"] = None if d["tie"] else (
        final or (player(m["winner"]).get("name") if m["finished"] else None))
    d["match_winner"] = d["winner"] if d["match_ended"] else None
    d["thrower"]=player(m["thrower"]).get("name")
    darts=[label(x) for x in m["throws"]]
    d["throws"] = (" · ".join(darts) or "")[:255] or None
    d["dart_count"] = len(darts)
    for i in range(3):
        d[f"dart{i+1}"]=darts[i] if i<len(darts) else None
    return d


def transitions(old, data):
    """Compare sets by player index, even if the order changes between legs."""
    same = bool(data["match_id"]) and old.get("match_id") == data["match_id"]
    data["set_winner"] = old.get("set_winner") if same else None
    if same:
        before = {p["index"]: p["sets"] for p in old["players"]}
        for p in data["players"]:
            prev = before.get(p["index"])
            if prev is not None and p["sets"] is not None and p["sets"] > prev:
                data["set_winner"] = p["name"]
                yield "set_won", (p["index"], p["sets"]), p["name"]
    if data["leg_finished"] and data["leg_winner"]:
        yield "leg_won", (data["set"], data["leg"]), data["leg_winner"]
    if data["match_ended"]:
        yield "match_ended", (), data["match_winner"]
