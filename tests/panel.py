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
    p.add_script_tag(path="custom_components/autodarts_live/frontend/panel.js")
    p.evaluate("""()=>{
    window.card=document.createElement('shb-autodarts-live-panel')
    document.body.append(card)
    card.narrow=true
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
    p.locator("#event").select_option("points")
    assert p.locator('.modes input[value="Killer"]').is_disabled()
    p.locator("#op").select_option("between")
    assert p.locator("#upper input").is_visible()
    p.locator("#event").select_option("twentysix")
    p.locator('.modes input[value="Gotcha"]').uncheck()
    assert p.locator('.modes input[value="X01"]').is_checked()
    p.locator(".lamps input[type=checkbox]").check()
    p.locator("#save").click()
    assert "Blinken" in p.locator(".rule").inner_text()
    p.locator("#close").click()
    p.locator("[aria-label=Vollbild]").click()
    assert not p.locator("#screen").is_visible()
    p.evaluate("""() => {
      const states = card.h.states;
      states['binary_sensor.test_online'].attributes = {
        autodarts_board:'board',board_title:'Dart',
        fields:states['binary_sensor.test_playing'].attributes.fields
      };
      card.hass = card.h;
    }""")
    assert p.evaluate("card.board === 'board' && card.options.length === 1")
    p.evaluate("""() => {
      card.hass = {states: {
        'binary_sensor.offline': {state:'off', attributes:{
          autodarts_board:'second',board_title:'Garten',fields:{online:'binary_sensor.offline'}
        }}
      }, user:{is_admin:false}};
    }""")
    assert p.evaluate("card.board === 'second'")
    assert p.locator("#editor").is_hidden()
    p.evaluate("""() => {
      card.h.states.other = {state:'off',attributes:{autodarts_board:'third',board_title:'Keller'}};
      card.hass = card.h;
    }""")
    p.get_by_text("Keller", exact=True).click()
    assert p.evaluate("card.board === 'third'")
    p.locator("[aria-label=Einstellungen]").click()
    p.get_by_text("Board wechseln").click()
    p.get_by_text("Garten", exact=True).click()
    assert p.evaluate("card.board === 'second'")
    assert not errors, errors
    print("Panel OK")
