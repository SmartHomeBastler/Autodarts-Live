import asyncio
import json
from aiohttp import web
from homeassistant.components import webhook
from homeassistant.core import callback
from homeassistant.helpers.entity import Entity
from .model import clean, transitions

DOMAIN = "autodarts_live"
PLATFORMS = ["sensor","binary_sensor"]


class Board:
    def __init__(self, entry):
        self.entry=entry
        self.listeners=set()
        self.timer=None
        self.data={}
        self.online=False
        self.add_players=None
        self.seen = {}
        self.engine = None
        self.fields = {}

    @callback
    def update(self, data=None):
        if self.timer:
            self.timer.cancel()
        self.online=data is not None
        if self.online:
            self.data=data
            self.timer=asyncio.get_running_loop().call_later(75,self.update)
            if self.add_players:
                self.add_players(data["count"])
        for fn in tuple(self.listeners):
            fn()

    async def receive(self,hass,key,request):
        try:
            if request.content_length is None or request.content_length>32768:
                return web.Response(status=413)
            m=json.loads(await request.read())
            json.dumps(m, allow_nan=False, ensure_ascii=False).encode("utf-8")
            if not isinstance(m,dict) or m.get("v")!=2:
                raise ValueError
            if m.get("type")=="state":
                data = clean(m)
                events = list(transitions(self.data, data))
                if self.engine:
                    self.engine.process(self.data if self.online else {}, data, events)
                self.update(data)
                for event, identity, winner in events:
                    token = (data["match_id"], event, *identity)
                    if not data["match_id"] or token in self.seen or hass is None:
                        continue
                    self.seen[token] = None
                    if len(self.seen) > 512:
                        del self.seen[next(iter(self.seen))]
                    hass.bus.async_fire(f"{DOMAIN}_{event}", {
                        "entry_id": self.entry.entry_id,
                        "winner": winner,
                        **{k: data[k] for k in ("match_id", "turn_id", "mode", "leg", "set", "tie")},
                    })
            elif m.get("type")=="offline":
                self.update()
            elif m.get("type")!="test":
                raise ValueError
        except (ValueError,TypeError,KeyError,AttributeError,RecursionError):
            return web.Response(status=400)
        return web.json_response({"autodarts_live":2,"ack":m["type"]})


class Field(Entity):
    _attr_should_poll=False
    _attr_has_entity_name=True

    def __init__(self, board, key, name):
        self.board=board
        self.key=key
        self._attr_name=name
        entry=board.entry
        self._attr_unique_id=f"{entry.entry_id}_{key}"
        self._attr_device_info={"identifiers":{(DOMAIN,entry.entry_id)},
            "name":entry.title,"manufacturer":"Smart Home Bastler","model":"Autodarts Live"}

    @property
    def available(self):
        return self.key=="online" or (self.board.online and self.key in self.board.data)

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.board.fields[self.key] = self
        self.board.listeners.add(self.async_write_ha_state)
        self.async_on_remove(lambda:self.board.listeners.discard(self.async_write_ha_state))


async def async_setup_entry(hass,entry):
    from .lighting import setup
    from . import panel
    board=Board(entry)
    board.engine = await setup(hass, entry)
    entry.runtime_data=board
    await hass.config_entries.async_forward_entry_setups(entry,PLATFORMS)
    for key in ("online", "playing"):
        if flag := board.fields.get(key):
            flag.async_write_ha_state()
    webhook.async_register(hass,DOMAIN,entry.title,entry.data["key"],board.receive,
                           local_only=True,allowed_methods=["POST"])
    await panel.async_add(hass, entry.entry_id)
    return True


async def async_unload_entry(hass,entry):
    if not await hass.config_entries.async_unload_platforms(entry,PLATFORMS):
        return False
    from . import panel
    await panel.async_remove(hass, entry.entry_id)
    await entry.runtime_data.engine.close()
    webhook.async_unregister(hass,entry.data["key"])
    if entry.runtime_data.timer:
        entry.runtime_data.timer.cancel()
    return True
