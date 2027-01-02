from homeassistant.components.binary_sensor import BinarySensorEntity
from . import Field


class Flag(Field,BinarySensorEntity):
    @property
    def extra_state_attributes(self):
        # Remains available before the first webhook and during disconnects.
        if self.key == "online":
            return {"autodarts_board": self.board.entry.entry_id,
                    "board_title": self.board.entry.title,
                    "fields": {k: v.entity_id for k, v in self.board.fields.items()}}
        if self.key == "playing":
            return {"autodarts_entry": self.board.entry.entry_id,
                    "board_title": self.board.entry.title,
                    "fields": {k: v.entity_id for k, v in self.board.fields.items()},
                    "cue": self.board.data.get("cue")}
        return None

    @property
    def is_on(self):
        return self.board.online if self.key=="online" else self.board.data.get(self.key)


async def async_setup_entry(hass,entry,async_add_entities):
    async_add_entities([Flag(entry.runtime_data,k,n) for k,n in [
        ("online","Live-Daten"),("playing","Spiel aktiv"),("bust","Überworfen"),
        ("leg_finished","Leg beendet"),("match_ended","Match beendet"),
        ("tie","Unentschieden"),("shanghai","Shanghai erzielt"),
        ("halved","Bermuda Punkte halbiert")]])
