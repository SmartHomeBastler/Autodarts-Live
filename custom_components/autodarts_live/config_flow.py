import voluptuous as vol
from homeassistant import config_entries
from homeassistant.components import webhook
from homeassistant.helpers.network import get_url, NoURLAvailableError
from homeassistant.core import callback
from . import DOMAIN


def address(hass, key):
    try:
        base = get_url(hass, allow_external=False, allow_cloud=False)
    except NoURLAvailableError:
        base = "http://homeassistant.local:8123"
    return base.rstrip("/") + "/api/webhook/" + key


class Flow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if user_input and user_input["name"].strip():
            self.name = user_input["name"].strip()
            self.key = webhook.async_generate_id()
            return await self.async_step_pair()
        return self.async_show_form(step_id="user", data_schema=vol.Schema({
            vol.Required("name", default="Dartzimmer"): str}))

    async def async_step_pair(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title=self.name, data={"key": self.key})
        return self.async_show_form(step_id="pair", data_schema=vol.Schema({}),
            description_placeholders={"url": address(self.hass, self.key)})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()


class Options(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data={})
        return self.async_show_form(step_id="init", data_schema=vol.Schema({}),
            description_placeholders={"url": address(self.hass, self.config_entry.data["key"])})
