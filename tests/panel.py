"""Run from repository root with Playwright and Chromium."""

from playwright.sync_api import sync_playwright
import shutil, os

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
        args=["--no-sandbox"],
    )
    p = browser.new_page(viewport={"width": 960, "height": 640})
    p.set_default_timeout(2200)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_script_tag(path="dashboard/shb-autodarts-live.js")
    p.evaluate("""()=>{
    window.card=document.createElement('shb-autodarts-live')
    document.body.append(card)
    card.setConfig({})
    card.requestFullscreen=()=>Promise.reject(Error('denied'))
    let rules=[]
    window.update=(mode,reset=false)=>{
      const fields={},states={}
      for(const [key,val] of Object.entries({playing:'on',online:'on',mode,count:2,active:'A',active_index:0,turn:40,thrower:'A',remaining:40,dart1:'D20'})){
        const id=(['playing','online'].includes(key)?'binary_sensor.':'sensor.')+'test_'+key
        fields[key]=id;states[id]={entity_id:id,state:String(val),attributes:{}}
      }
      states[fields.playing].attributes={fields,autodarts_entry:'board',cue:reset?{time:Date.now()/1000,items:[['gotcha',40,1]]}:null}
      states[fields.mode].attributes={variantState:{lives:[3,2]},variantSettings:{targetScore:301,livesRequired:3}}
      states[fields.count].attributes.players=[{name:'A',index:0,remaining:40},{name:'B',index:1,remaining:reset?0:40}]
      states['light.room']={entity_id:'light.room',attributes:{friendly_name:'Raum'}}
      card.hass={states,user:{is_admin:true},callWS:async m=>{if(m.action==='save')rules=m.rules;return rules}}
    };update('Gotcha')
    }""")
    assert p.locator(".seat").count() == 2
    assert "D20" in p.locator("footer").inner_text()
    p.evaluate("update('Gotcha',true)")
    assert "GOTCHA!" in p.locator(".roster").inner_text()
    p.evaluate("update('Killer')")
    assert "KILLER" in p.locator("article").inner_text()
    p.locator("[aria-label=Vollbild]").click()
    assert p.locator("#screen[open]").bounding_box()["width"] == 960
    p.locator("[aria-label=Einstellungen]").click()
    p.locator("#editor").click()
    p.locator("#add").click()
    assert p.locator("[data-fx]").count() == 18
    p.locator("[data-fx=blink]").click()
    p.locator("input[type=checkbox]").check()
    p.locator("#save").click()
    assert "Blinken" in p.locator(".rule").inner_text()
    p.locator("#close").click()
    p.locator("[aria-label=Vollbild]").click()
    assert not p.locator("#screen").is_visible()
    assert not errors, errors
    print("Panel OK")
