from homeassistant.components.binary_sensor import BinarySensorEntity
from . import Field


class Flag(Field,BinarySensorEntity):
    @property
    def is_on(self):
        return self.board.online if self.key=="online" else self.board.data.get(self.key)


async def async_setup_entry(hass,entry,async_add_entities):
    async_add_entities([Flag(entry.runtime_data,k,n) for k,n in [
        ("online","Live-Daten"),("playing","Spiel aktiv"),("bust","Überworfen"),
        ("leg_finished","Leg beendet"),("match_ended","Match beendet"),
        ("tie","Unentschieden"),("shanghai","Shanghai erzielt"),
        ("halved","Bermuda Punkte halbiert")]])
