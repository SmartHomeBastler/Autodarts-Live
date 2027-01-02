"""One sidebar panel shared by all configured dartboards."""
import asyncio
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig

_LOGGER = logging.getLogger(__name__)
_KEY = "autodarts_live.sidebar"
_URL = "/autodarts_live/panel.js"


class Sidebar:
    def __init__(self):
        self.lock = asyncio.Lock()
        self.entries = set()
        self.served = False
        self.path = None
        self.panel = None


async def async_add(hass, entry_id):
    sidebar = hass.data.setdefault(_KEY, Sidebar())
    async with sidebar.lock:
        sidebar.entries.add(entry_id)
        if sidebar.path:
            return
        try:
            if not sidebar.served:
                file = Path(__file__).parent / "frontend" / "panel.js"
                await hass.http.async_register_static_paths(
                    [StaticPathConfig(_URL, str(file), False)]
                )
                sidebar.served = True
            panels = hass.data.get(frontend.DATA_PANELS, {})
            path = "autodarts-live"
            if path in panels:
                path = "shb-autodarts-live"
                _LOGGER.warning("Dashboard /autodarts-live already exists. Using /%s", path)
            if path in panels:
                _LOGGER.error("Both Autodarts panel paths are occupied")
                return
            await panel_custom.async_register_panel(
                hass,
                frontend_url_path=path,
                webcomponent_name="shb-autodarts-live-panel",
                sidebar_title="Autodarts Live",
                sidebar_icon="mdi:bullseye-arrow",
                module_url=f"{_URL}?v=2.3.1",
                embed_iframe=False,
                require_admin=False,
            )
            sidebar.panel = hass.data[frontend.DATA_PANELS][path]
            sidebar.path = path
        except Exception:
            # Keep live sensors, webhooks and lighting operational.
            _LOGGER.exception("Could not register the Autodarts Live sidebar panel")


async def async_remove(hass, entry_id):
    sidebar = hass.data.get(_KEY)
    if not sidebar:
        return
    async with sidebar.lock:
        sidebar.entries.discard(entry_id)
        if sidebar.entries or not sidebar.path:
            return
        if hass.data.get(frontend.DATA_PANELS, {}).get(sidebar.path) is sidebar.panel:
            frontend.async_remove_panel(hass, sidebar.path)
        sidebar.path = sidebar.panel = None
