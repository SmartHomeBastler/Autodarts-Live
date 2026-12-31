from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from . import Field


class Value(Field,SensorEntity):
    @property
    def native_value(self):
        return self.board.data.get(self.key)

    @property
    def extra_state_attributes(self):
        if self.key == "mode":
            return {k: self.board.data.get(k, {}) for k in ("variantState", "variantSettings")}
        if self.key=="count":
            return {"players":self.board.data.get("players",[])}
        return None


async def async_setup_entry(hass,entry,async_add_entities):
    b=entry.runtime_data
    names=dict(mode="Spielmodus",base="Startpunkte",kind="Spielart",board="Board",
        out="Out-Modus",round="Runde",leg="Leg",set="Set",count="Spieleranzahl",
        active="Aktiver Spieler",remaining="Restpunkte",guide="Checkout-Vorschlag",
        thrower="Werfer der Aufnahme",turn="Aufnahme",throws="Würfe",
        dart1="Pfeil 1",dart2="Pfeil 2",dart3="Pfeil 3",winner="Gewinner",
        match_id="Match-ID",turn_id="Aufnahme-ID",active_index="Aktiver Spieler Index",
        points="Punktestand",target="Rundenziel",dart_count="Pfeile der Aufnahme",
        legs_target="Legs Ziel",sets_target="Sets Ziel",leg_winner="Leg-Sieger",
        set_winner="Letzter Set-Sieger",match_winner="Match-Sieger")
    async_add_entities([Value(b,k,n) for k,n in names.items()])
    slots=0

    @callback
    def add_players(count):
        nonlocal slots
        fields=dict(name="Name",remaining="Restpunkte",average="Average",
                    checkout="Checkoutquote in Prozent",darts="Pfeile",guide="Checkout",
                    index="Index",legs="Legs",sets="Sets",mpr="MPR",points="Punktestand")
        if count>slots:
            async_add_entities([Value(b,f"p{i}_{k}",f"Spieler {i} {n}")
                for i in range(slots+1,count+1) for k,n in fields.items()])
            slots=count
    b.add_players=add_players
    add_players(2)
