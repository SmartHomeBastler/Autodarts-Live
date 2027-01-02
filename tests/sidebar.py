"""Simulate the HA panel registry without a running Home Assistant."""
import asyncio
import importlib.util
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace
from unittest.mock import AsyncMock

root = Path("custom_components/autodarts_live")
for name in ("homeassistant", "homeassistant.components", "homeassistant.components.http"):
    sys.modules[name] = ModuleType(name)
sys.modules["homeassistant.components.http"].StaticPathConfig = lambda *args: args
components = sys.modules["homeassistant.components"]
components.frontend = SimpleNamespace(
    DATA_PANELS="panels",
    async_remove_panel=lambda hass, path: hass.data["panels"].pop(path),
)


async def register(hass, **options):
    await asyncio.sleep(0)
    path = options["frontend_url_path"]
    assert path not in hass.data["panels"]
    assert options["webcomponent_name"] in (root / "frontend/panel.js").read_text()
    assert options["module_url"].split("?")[0] == hass.http.async_register_static_paths.call_args.args[0][0][0]
    hass.data["panels"][path] = options


components.panel_custom = SimpleNamespace(async_register_panel=register)
spec = importlib.util.spec_from_file_location("sidebar", root / "panel.py")
panel = importlib.util.module_from_spec(spec)
spec.loader.exec_module(panel)


async def run():
    panels = {}
    hass = SimpleNamespace(data={"panels": panels}, http=AsyncMock())
    await asyncio.gather(panel.async_add(hass, "a"), panel.async_add(hass, "b"))
    assert list(panels) == ["autodarts-live"]
    await panel.async_remove(hass, "a")
    assert len(panels) == 1
    await panel.async_remove(hass, "b")
    assert not panels
    panels["autodarts-live"] = "manual"
    await panel.async_add(hass, "b")
    assert "shb-autodarts-live" in panels
    await panel.async_remove(hass, "b")
    assert panels == {"autodarts-live": "manual"}
    hass.http.async_register_static_paths.assert_awaited_once()
    print("Sidebar OK")


asyncio.run(run())
