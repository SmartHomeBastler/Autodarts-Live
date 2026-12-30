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
    d["playing"]=not m["finished"]
    d["bust"]=m.get("bust") is True
    d["count"]=len(players)
    d["players"]=[]
    for i,p in enumerate(players,1):
        row={"name":label(p["name"]), "remaining":num(p["remaining"]),
             "average":num(p["average"]), "checkout":num(p["checkout"]),
             "darts":num(p["darts"]), "guide":label(p["guide"])}
        d["players"].append(row)
        d.update({f"p{i}_{k}":v for k,v in row.items()})
    def player(i):
        return d["players"][i] if type(i) is int and 0<=i<len(players) else {}
    active=player(m["active"]) if d["playing"] else {}
    d["active"]=active.get("name")
    d["remaining"]=active.get("remaining")
    d["guide"]=active.get("guide") or None
    d["winner"]=player(m["winner"]).get("name") if m["finished"] else None
    d["thrower"]=player(m["thrower"]).get("name")
    darts=[label(x) for x in m["throws"]]
    d["throws"]=" · ".join(darts) or None
    for i in range(3):
        d[f"dart{i+1}"]=darts[i] if i<len(darts) else None
    return d
