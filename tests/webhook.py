import asyncio,sys,types
from aiohttp import web,ClientSession
from aiohttp.test_utils import TestServer
from types import SimpleNamespace as NS
sys.path.insert(0,'custom_components')
for mod in ['homeassistant','homeassistant.components','homeassistant.core','homeassistant.helpers','homeassistant.helpers.entity']:
 sys.modules[mod]=types.ModuleType(mod)
sys.modules['homeassistant.components'].webhook=NS()
sys.modules['homeassistant.core'].callback=lambda x:x
sys.modules['homeassistant.helpers.entity'].Entity=type('Entity',(),{})
from autodarts_live import Board
Entity = sys.modules['homeassistant.helpers.entity'].Entity
for component, cls in [('sensor','SensorEntity'), ('binary_sensor','BinarySensorEntity')]:
 module = types.ModuleType(component)
 setattr(module, cls, type(cls, (Entity,), {}))
 sys.modules['homeassistant.components.'+component] = module
from autodarts_live import sensor, binary_sensor
async def run():
 b=Board(NS(entry_id='demo',title='Dart'))
 b.entry.runtime_data=b
 entities=[]
 for platform in (sensor,binary_sensor):
  await platform.async_setup_entry(None,b.entry,entities.extend)
 assert len({e._attr_unique_id for e in entities})==len(entities)
 events=[]
 hass=NS(bus=NS(async_fire=lambda k,v:events.append((k,v))))
 log=[]
 b.listeners.add(lambda:log.append(b.data.copy() if b.online else None))
 async def handle(req):
  result=await b.receive(hass,None,req)
  for e in entities:
   if not e.available: continue
   if isinstance(e,sensor.Value):
    assert e.native_value==b.data[e.key]
    if e.key=="mode": assert "variantState" in e.extra_state_attributes
   else: assert type(e.is_on) is bool
  return result
 app=web.Application()
 path='/api/webhook/'+'a'*64
 app.router.add_post(path,handle)
 async with TestServer(app) as srv:
  url=str(srv.make_url(path))
  p=await asyncio.create_subprocess_exec('node','tests/replay.cjs',url,*sys.argv[1:])
  assert await p.wait()==0
  assert log[-7]["p1_mpr"]==2.5 and log[-6]["mode"]=="Killer" and log[-5]["mode"]=="Gotcha"
  assert log[-4]["shanghai"] and log[-4]["target"]==20
  assert log[-3]["halved"] and not log[-3]["shanghai"]
  assert log[-2]["tie"] and not log[-2]["winner"] and log[-1] is None
  assert sum(e["match_id"]=="test" for _,e in events)==1
  assert [k for k,_ in events]==["autodarts_live_"+x for x in ("leg_won","match_ended","set_won","leg_won","match_ended","match_ended")]
  assert events[0][1]["winner"] == events[1][1]["winner"] == "A"
  assert events[2][1]["winner"]==log[-8]["p1_name"]==log[-8]["match_winner"]
  assert log[-8]["p1_sets"]==2 and log[-8]["set_winner"]==log[-8]["match_winner"]
  async with ClientSession() as c:
   assert (await c.post(url,json={'type':'state','v':2})).status==400
  print('OK')
asyncio.run(run())
