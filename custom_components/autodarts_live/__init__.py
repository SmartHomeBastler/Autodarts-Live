import asyncio
import json
from aiohttp import web
from homeassistant.components import webhook
from homeassistant.core import callback
from homeassistant.helpers.entity import Entity
from .model import clean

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
            if not isinstance(m,dict) or m.get("v")!=2:
                raise ValueError
            if m.get("type")=="state":
                self.update(clean(m))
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
        self.board.listeners.add(self.async_write_ha_state)
        self.async_on_remove(lambda:self.board.listeners.discard(self.async_write_ha_state))


async def async_setup_entry(hass,entry):
    board=Board(entry)
    entry.runtime_data=board
    await hass.config_entries.async_forward_entry_setups(entry,PLATFORMS)
    webhook.async_register(hass,DOMAIN,entry.title,entry.data["key"],board.receive,
                           local_only=True,allowed_methods=["POST"])
    return True


async def async_unload_entry(hass,entry):
    if not await hass.config_entries.async_unload_platforms(entry,PLATFORMS):
        return False
    webhook.async_unregister(hass,entry.data["key"])
    if entry.runtime_data.timer:
        entry.runtime_data.timer.cancel()
    return True
