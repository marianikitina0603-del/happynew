"""Production HTTP-origin regression, real ES modules, WebCrypto and localStorage.
The existing CI starts the nested static server before running this file.
Only synthetic QA sessions are used. No production mutation.
"""
import json,os,sys,tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
HERE=Path(tempfile.mkdtemp(prefix='happynew-qa-'))
ROOMS=['bayun','auka','solovey','firebird','koschei']
REG=json.loads((ROOT/'data/actions.json').read_text()); BANK=json.loads((ROOT/'data/lesson.json').read_text()); STORY=json.loads((ROOT/'data/story.json').read_text()); MAN={r:json.loads((ROOT/f'modules/{r}/manifest.json').read_text()) for r in ROOMS}
URL=os.environ.get('HAPPYNEW_URL','http://127.0.0.1:8765/happynew/')
BASE=urlparse(URL).path.rstrip('/')+'/'
COMMON=[p for p in STORY['assets'] if p.startswith('assets/characters/') or p in ['assets/bg/intro_hut.webp','assets/bg/hut_plan.webp','assets/props/letter.webp','assets/props/hut_key.webp','assets/props/rulebook.webp'] or p in [r['decor'] for r in STORY['rooms']]]
ALL_ASSETS=set(COMMON+STORY['assets']+sum([m['assets'] for m in MAN.values()],[]));
def launch_page(browser,disk=None,session=None,viewport=None,paths=None):
 page=browser.new_page(viewport=viewport or {'width':1280,'height':1000},has_touch=True,reduced_motion='reduce')
 page.set_default_timeout(10000);page.fixture_errors=[];page.on('pageerror',lambda e:page.fixture_errors.append(str(e)))
 # For restore/damage tests only: inject saved synthetic QA snapshots into a fresh browser context.
 # Native storage, fetch, ES modules, WebCrypto and image decoding are used for the normal journey.
 seed=json.dumps({'disk':disk or {},'session':session or {}})
 page.add_init_script('''(()=>{const seed='''+seed+''';if(!sessionStorage.getItem('qa-native-seeded')){for(const [k,v] of Object.entries(seed.disk))localStorage.setItem(k,v);for(const [k,v] of Object.entries(seed.session))sessionStorage.setItem(k,v);sessionStorage.setItem('qa-native-seeded','1')}window.readDisk=()=>({disk:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),session:Object.fromEntries(Object.keys(sessionStorage).map(k=>[k,sessionStorage.getItem(k)]))});const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.failStorage&&this===localStorage)throw Error('QA storage failure');return set.call(this,k,v)}})();''')
 if paths is not None:
  def resource(route):
   path=urlparse(route.request.url).path
   key=path[len(BASE):] if path.startswith(BASE) else path.lstrip('/')
   if key not in paths:route.abort()
   else:route.continue_()
  page.route('**/assets/**',resource)
 page.goto(URL,wait_until='load');return page

def restart(browser,page,paths=None,viewport=None):
 assert not page.fixture_errors,page.fixture_errors
 page.reload(wait_until='load');expect(page.locator('#status')).to_contain_text('/25');close_story(page);return page

def close_story(page):
 page.wait_for_timeout(120)
 if page.locator('dialog.story-dialog[open]').count():page.get_by_role('button',name='Пропустить',exact=True).click();expect(page.locator('dialog')).not_to_be_visible()
def btn(page,text):return page.get_by_role('button',name=text,exact=True)
def state(page):
 d=page.evaluate('readDisk()')['disk'];ss=[json.loads(v) for k,v in d.items() if k.startswith('happynew:grade6-common-fractions-60:1:1:')];return ss[-1]
def solve(page,t,wrong=False):
 expect(page.locator('#modal-title')).to_have_text('Служебная проверка знаний');form=page.locator('#modal-body form');expect(form).to_have_attribute('data-task-id',t['id']);typ=t['type']
 if t['id']=='bayun-02':
  f=form.locator('.math-statement .math-fraction');expect(f).to_have_count(1);expect(f.locator('.math-numerator')).to_have_text('4 × 5');expect(f.locator('.math-denominator')).to_have_text('15 × 6');assert f.locator('.math-numerator').bounding_box()['y'] < f.locator('.math-denominator').bounding_box()['y'];btn(page,'Показать решение').click();expect(form.locator('[role=status] .math-fraction')).to_have_count(3);print('PASS stacked fractions in task and solution',flush=True)
 if t['id']=='bayun-03':
  btn(page,'Подсказка').click();btn(page,'Подсказка').click();expect(form.locator('[role=status] .math-fraction')).to_have_count(2)
 if t['id']=='solovey-02':
  expect(form.locator('.math-statement .math-whole')).to_have_text('6')
 if t['id']=='firebird-01':
  expect(form.locator('.math-choice-key .math-fraction')).to_have_count(3);form.locator('select').first.select_option('a');expect(form.locator('.math-choice-preview .math-numerator').first).to_have_text('5');print('PASS stacked choice fractions',flush=True)
 if typ=='singleChoice':
  if wrong:
   form.locator(f'input[type=radio]:not([value="{t["answer"]}"])').first.check();btn(page,'Проверить').click();expect(page.locator('dialog')).to_be_visible()
  form.locator(f'input[value="{t["answer"]}"]').check()
 elif typ=='sequence':
  if wrong:
   for i,val in enumerate(reversed(t['answer'])):form.locator('select').nth(i).select_option(val)
   btn(page,'Проверить').click();expect(page.locator('dialog')).to_be_visible()
  for i,val in enumerate(t['answer']):form.locator('select').nth(i).select_option(val)
 else:
  field=form.locator('input:not([type=checkbox],[type=radio])')
  if wrong:field.fill('99999');btn(page,'Проверить').click();expect(page.locator('dialog')).to_be_visible()
  field.fill(t['answer'])
 btn(page,'Проверить').click();expect(page.locator('dialog')).not_to_be_visible()
def drag(page,source,target):
 source.scroll_into_view_if_needed();target.scroll_into_view_if_needed();a=source.bounding_box();b=target.bounding_box();assert a and b;page.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);page.mouse.down();page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=12);page.mouse.up()
def check_navigation_layout(page):
 expect(page.locator('header h1')).to_have_text('Яга в отпуске')
 expect(page.locator('header small')).to_have_count(0)
 expect(page.locator('#toolbar button')).to_have_count(9) # includes sound toggle
 main=page.locator('#app').bounding_box();nav=page.locator('#toolbar').bounding_box()
 assert main and nav and nav['x']>=main['x']+main['width']-1
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.set_viewport_size({'width':390,'height':844})
 main=page.locator('#app').bounding_box();nav=page.locator('#toolbar').bounding_box()
 assert main and nav and nav['y']>=main['y']+main['height']-1
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.locator('#toolbar').get_by_role('button',name='Устав',exact=True).click()
 expect(page.locator('dialog')).to_be_visible();page.keyboard.press('Escape')
 expect(page.locator('dialog')).not_to_be_visible()
 page.set_viewport_size({'width':1280,'height':1000})
 print('PASS compact header and responsive navigation',flush=True)
def check_hut_map(page):
 grid=page.locator('.hut-map-stage .room-grid')
 expect(grid.locator('button')).to_have_count(5)
 for width in (1280,390):
  page.set_viewport_size({'width':width,'height':1000})
  stage=page.locator('.hut-map-stage').bounding_box()
  assert abs(stage['width']/stage['height']-16/9)<0.06
  boxes={}
  for room in ROOMS:
   card=grid.locator(f'[data-room="{room}"]')
   expect(card.locator('.map-room-title')).to_be_visible()
   expect(card.locator('.map-room-state')).to_have_text('завершена' if room=='bayun' else 'доступна' if room=='auka' else 'закрыта')
   assert card.is_disabled()==(room not in ('bayun','auka'))
   box=card.bounding_box();assert box and box['height']>=44
   boxes[room]=((box['x']+box['width']/2-stage['x'])/stage['width'],(box['y']+box['height']/2-stage['y'])/stage['height'])
   assert box['x']>=stage['x'] and box['x']+box['width']<=stage['x']+stage['width']
  assert boxes['bayun'][0]<boxes['solovey'][0]<boxes['firebird'][0]
  assert boxes['bayun'][1]<boxes['auka'][1] and boxes['firebird'][1]<boxes['koschei'][1]
  assert boxes['auka'][0]<.4 and boxes['koschei'][0]>.6
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  assert btn(page,'Наружная дверь — праздничная поляна').is_disabled()
 page.set_viewport_size({'width':1280,'height':1000})
 print('PASS hut map room positions, separate status, locks and mobile width',flush=True)
def check_inventory(page,ids,mobile=False):
 btn(page,'Инвентарь').click()
 expect(page.locator('#modal-title')).to_have_text('Инвентарь')
 cards=page.locator('.inventory-grid .inventory-card')
 expect(cards).to_have_count(len(ids))
 assert cards.evaluate_all("(els)=>els.map(e=>e.dataset.inventoryId)")==ids
 for card in cards.all():
  expect(card.locator('.inventory-name')).to_be_visible()
  expect(card.locator('img.inventory-picture')).to_be_visible()
  expect(card.locator('img.inventory-picture')).to_have_js_property('complete',True)
  assert card.locator('img.inventory-picture').evaluate("(e)=>e.naturalWidth>0")
 if mobile:
  old=page.viewport_size
  page.set_viewport_size({'width':390,'height':844})
  assert page.locator('.inventory-grid').evaluate("(e)=>e.scrollWidth<=e.clientWidth")
  assert page.locator('#modal').evaluate("(e)=>e.scrollWidth<=e.clientWidth")
  page.set_viewport_size(old)
 page.locator('#modal-close').click()
 expect(page.locator('dialog')).not_to_be_visible()
 print('PASS illustrated inventory',len(ids),flush=True)
def check_ui_revision(page,room):
 # Entry, shell CSS and the dynamically mounted room CSS/JS must share one release key.
 revision=page.locator('script[type=module][src*="js/app.js"]').evaluate("(e)=>new URL(e.src).searchParams.get('v')")
 assert revision
 assert page.locator('link[href*="styles/app.css"]').evaluate("(e)=>new URL(e.href).searchParams.get('v')")==revision
 css=page.locator(f'link[href*="modules/{room}/module.css"]')
 expect(css).to_have_count(1)
 assert css.evaluate("(e)=>new URL(e.href).searchParams.get('v')")==revision
 page.wait_for_function("""([room,revision])=>performance.getEntriesByType('resource').some(e=>{const u=new URL(e.name);return u.pathname.endsWith('/modules/'+room+'/module.js')&&u.searchParams.get('v')===revision})""",arg=[room,revision])
 print('PASS versioned room JS and CSS',room,revision,flush=True)
def check_koschei_grounding(page):
 old=page.viewport_size
 for width in (1280,390):
  page.set_viewport_size({'width':width,'height':1000})
  hero=page.locator('.ko-hero img')
  expect(hero).to_be_visible()
  expect(hero).to_have_js_property('complete',True)
  assert hero.evaluate("(e)=>e.naturalWidth>0 && Math.abs(e.naturalWidth/e.naturalHeight-1)<.01")
  board=page.locator('.ko-board').bounding_box();sprite=hero.bounding_box()
  assert board and sprite
  assert abs(sprite['width']/sprite['height']-1)<.04
  assert abs((sprite['y']+sprite['height']-board['y'])/board['height']-.84)<.015
  assert sprite['height']/board['height']>(.60 if width==1280 else .44)
  assert page.locator('.ko-chest').count()==5 and page.locator('.ko-case').count()==5
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.set_viewport_size(old)
 print('PASS Koschei sprite scale and floor anchor on desktop/mobile',flush=True)
def check_room_panels(page,room):
 stage={'bayun':'.by-stage','auka':'.au-stage','solovey':'.sv-stage','firebird':'.fb-stage','koschei':'.ko-board'}[room]
 panel={'bayun':'.by-head','auka':'.au-head','solovey':'.sv-head','firebird':'.fb-head','koschei':'.ko-panel>h2'}[room]
 expect(page.locator(stage)).to_be_visible()
 expect(page.locator(panel)).to_be_hidden()
 if room=='koschei':
  expect(page.locator('.ko-count')).to_be_hidden()
  expect(page.locator('.ko-instruction')).to_be_visible()
  assert page.locator('.ko-panel').bounding_box()['y']>=page.locator(stage).bounding_box()['y']+page.locator(stage).bounding_box()['height']-1
 print('PASS no duplicate room panels',room,flush=True)
def check_final_sign_positions(page):
 old=page.viewport_size
 for width in (1280,390):
  page.set_viewport_size({'width':width,'height':1000})
  signs=page.locator('.fi-signboard')
  expect(signs).to_have_count(5)
  assert signs.evaluate_all("""signs=>{
   const stage=document.querySelector('.fi-stage').getBoundingClientRect();
   const lamps=[...document.querySelectorAll('.fi-lantern>.fi-sprite')].map(e=>{
    const b=e.getBoundingClientRect();
    // The approved square lantern sprite occupies the middle half horizontally.
    return {left:b.left+b.width*.25,right:b.right-b.width*.25,top:b.top,bottom:b.bottom};
   });
   const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
   const boxes=signs.map(e=>e.getBoundingClientRect());
   return boxes.every((b,i)=>b.left>=stage.left&&b.right<=stage.right&&b.top>=stage.top&&b.bottom<=stage.bottom&&
     lamps.every(l=>!overlap(b,l))&&boxes.every((other,j)=>i===j||!overlap(b,other)));
  }""")
 page.set_viewport_size(old)
 print('PASS final route signboards do not overlap lantern silhouettes or one another',flush=True)
def run():
 with sync_playwright() as p:
  b=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),args=['--no-sandbox']);page=launch_page(b);expect(page.locator('#status')).to_contain_text('0/25');close_story(page);check_navigation_layout(page);expect(page.locator('#notice')).to_have_count(0);check_inventory(page,['key','rulebook']);btn(page,'Приступить к обязанностям').click();close_story(page)
  for ri,r in enumerate(ROOMS):
   if ri:
    btn(page,'План').click()
    if ri==1:check_hut_map(page)
    page.locator('.room-grid button').nth(ri).click();close_story(page)
   caption=page.locator('.room-host > .room-caption')
   expect(caption.locator('h2')).to_have_text(STORY['rooms'][ri]['title'])
   expect(caption.locator('.room-caption-progress')).to_have_text(STORY['rooms'][ri]['hero']+' · 0/5')
   box=caption.bounding_box();slot=page.locator('#module-root').bounding_box()
   assert box and slot and box['height']<=48 and 0<=slot['y']-(box['y']+box['height'])<=12
   print('PASS compact room caption',r,flush=True)
   check_room_panels(page,r)
   if r=='koschei':check_koschei_grounding(page)
   room_tasks=BANK['locations'][ri]['tasks']
   if r=='koschei':
    order=state(page)['koscheiOrder']
    assert sorted(order)==[f'case0{i}' for i in range(1,6)]
    assert order!=sorted(order)
    room_tasks=[next(t for t in room_tasks if t['actionId']==id) for id in order]
   for i,t in enumerate(room_tasks,1):
    a=next(a for a in REG['actions'] if a['taskId']==t['id']);n=t['id'][-2:];pl=a['expectedPayload'];sel={'bayun':f'#{t["id"]} .by-open','auka':f'[data-task="{t["id"]}"]','solovey':f'[data-task="{t["id"]}"]','firebird':f'[data-task="{t["id"]}"]','koschei':f'#chest{n}'}[r];page.locator(sel).click();solve(page,t,i==1);page.wait_for_timeout(100)
    if i==1:
     assert state(page)['taskStates'][t['id']]['status']=='solved';page=restart(b,page);assert state(page)['taskStates'][t['id']]['status']=='solved';print('PASS DOM reopen solved',r,flush=True)
    if r=='bayun':
     page.locator(f'[data-field=field{n}]').click();
     if i==1:
      page=restart(b,page);assert state(page)['sceneStates']['bayun']['fieldId']=='field01';print('PASS reopen filled document field',flush=True)
     if i==1:page.locator('[data-stamp=verified]').click();page.locator(f'[data-target=field{n}]').click();assert len(state(page)['completedActions'])==0
     if i==2:
      page.set_viewport_size({'width':1440,'height':1200});drag(page,page.locator(f'[data-stamp={pl["stampId"]}]'),page.locator(f'[data-target=field{n}]'));print('PASS actual mouse drag',flush=True)
     else:
      page.locator(f'[data-stamp={pl["stampId"]}]').click();page.locator(f'[data-target=field{n}]').press('Enter')
    elif r=='auka':
     if i==1:check_ui_revision(page,r)
     page.locator(f'[data-ref-node={pl["from"]}]').click();page.locator(f'[data-ref-node={pl["to"]}]').click();
     if i==1:
      page=restart(b,page);assert state(page)['sceneStates']['auka']['pendingTo']=='P1';print('PASS reopen selected route segment',flush=True)
     if i==1:page.locator(f'[data-sign]:not([data-sign={pl["signId"]}])').click();assert state(page)['taskStates'][t['id']]['status']=='solved'
     page.locator(f'[data-sign={pl["signId"]}]').click()
     expect(page.locator(f'[data-node="{pl["from"]}"]')).to_be_hidden()
     if i<5:
      expect(page.locator(f'[data-node="{pl["to"]}"]')).to_be_visible()
     else:
      expect(page.locator('.au-node:visible')).to_have_count(0)
     expect(page.locator('[data-sign-placed]')).to_have_count(i)
     expect(page.locator('[data-light]')).to_have_count(i)
     assert page.locator(f'[data-sign-placed="{pl["signId"]}"] .au-sign-text').evaluate("(e)=>getComputedStyle(e).backgroundColor")=='rgba(0, 0, 0, 0)'
    elif r=='solovey':
     if i==1:page.locator('.sv-option').first.click();assert page.locator(f'[data-action={a["actionId"]}]').is_disabled()
     page.locator(f'[data-setting={pl["settingId"]}]').click();
     if i==1:
      page=restart(b,page);assert state(page)['sceneStates']['solovey']['pendingSettingId']==pl['settingId'];print('PASS reopen selected musical setting',flush=True)
     page.locator(f'[data-action={a["actionId"]}]').click()
    elif r=='firebird':
     if i==1:
      diagnostic=page.locator('.fb-diagnostic')
      expect(diagnostic).to_have_count(1)
      expect(diagnostic).to_be_hidden()
      expect(diagnostic).to_contain_text('6/6',timeout=15000)
      assert diagnostic.get_attribute('role') is None
      print('PASS graphics audit retained but hidden in production',flush=True)
     btn(page,'Выбрать луч').click()
     if i==1:page.locator('[data-slot=slot02]').tap();page.locator('[data-slot=slot03]').tap();expect(page.locator('[data-slot=slot01]')).to_have_class(__import__('re').compile('fb-strong'))
     if i==1:
      page=restart(b,page);expect(page.locator('[data-slot=slot01]')).to_have_class(__import__('re').compile('fb-strong'));print('PASS reopen ray hint',flush=True)
     page.locator(f'[data-slot=slot{n}]').tap()
    else:
     page.locator(sel).click();
     if i==1:
      page=restart(b,page);expect(page.locator('.ko-item')).to_be_visible();print('PASS reopen opened chest',flush=True)
     page.locator('.ko-item').tap()
     if i==1:
      wrong_case=next(id for id in order if id!=pl['caseId']);page.locator('#'+wrong_case).tap();assert len(state(page)['completedActions'])==20
      assert state(page)['koscheiOrder']==order
     page.locator('#'+pl['caseId']).press('Enter')
    expect(page.locator('#status')).to_contain_text(f'{ri*5+i}/25 действий');assert len(state(page)['completedActions'])==ri*5+i;expect(page.locator('.room-caption-progress')).to_have_text(STORY['rooms'][ri]['hero']+f' · {i}/5');print('PASS DOM',r,n,flush=True)
   close_story(page)
   check_inventory(page,['key','rulebook']+ROOMS[:ri+1]+(['gift_apple','gift_mirror','gift_tablecloth','gift_boots','gift_yarn'] if ri==4 else []),mobile=ri==4)
   if ri==4:
    page=restart(b,page);expect(btn(page,'Утвердить дело')).to_be_visible();print('PASS reopen after last commit',flush=True)
  btn(page,'Утвердить дело').click();btn(page,'Поставить печать «Утверждено»').click();close_story(page);btn(page,'План').click();btn(page,'Наружная дверь — праздничная поляна').click();close_story(page)
  expect(page.locator('.fi-lantern')).to_have_count(5);check_final_sign_positions(page);expect(page.locator('.fi-instrument')).to_have_count(5);expect(page.locator('.fi-case')).to_have_count(5);expect(page.locator('.fi-contents')).to_contain_text('Скатерть-самобранка');expect(page.locator('.fi-contents')).to_contain_text('Согласованное сопровождение');final_snapshot=page.evaluate('readDisk()');page.screenshot(path=str(HERE/'final-before.png'));
  page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.screenshot(path=str(HERE/'final-mobile.png'));page.set_viewport_size({'width':1280,'height':1000});print('PASS resize and 390px no horizontal overflow',flush=True)
  for k,label in [('route','Указатель'),('music','Музыкальная беседка'),('star','Ёлка'),('gifts','Витрины')]:
   btn(page,label).click();assert not state(page)['inspectionChecks'][k];expect(btn(page,label+' ✓')).to_be_visible(timeout=35000);assert state(page)['inspectionChecks'][k];print('PASS inspection',k,flush=True)
  btn(page,'Подписать итоговый акт').click();close_story(page);assert state(page)['finalActSigned'];btn(page,'Почётный мастер новогодних чудес').click();expect(page.locator('#modal-title')).to_contain_text('Почётный мастер');print('PASS 25+25, 4 inspections, final certificate',flush=True);assert not page.fixture_errors,page.fixture_errors;page.locator('#modal-close').click();page.screenshot(path=str(HERE/'final-after.png'));
  finished=page.evaluate('readDisk()');page=restart(b,page);assert state(page)['finalActSigned'];btn(page,'План').click();page.locator('.room-grid button').first.click();close_story(page);assert page.locator('.by-open').first.is_disabled();assert len(state(page)['completedActions'])==25;print('PASS reopen final and read-only room',flush=True);assert not page.fixture_errors,page.fixture_errors;page.close();
  import copy
  damaged=copy.deepcopy(finished);key=next(k for k in damaged['disk'] if k.startswith('happynew:grade6-common-fractions-60:1:1:'));raw=json.loads(damaged['disk'][key]);del raw['completedActions']['edge02'];damaged['disk'][key]=json.dumps(raw);repair=launch_page(b,**damaged);close_story(repair);expect(repair.locator('#status')).to_contain_text('24/25 действий');repair.locator('.room-grid button').nth(1).click();close_story(repair);expect(repair.locator('.au-count, .au-counter')).to_contain_text('4') if repair.locator('.au-count, .au-counter').count() else None;assert state(repair)['taskStates']['auka-02']['status']=='solved';repair.locator('[data-ref-node=P1]').click();repair.locator('[data-ref-node=P2]').click();repair.locator('[data-sign=sign02]').click();expect(repair.locator('#status')).to_contain_text('25/25 действий');sr=state(repair);assert not sr['approvedCase'] and not sr['finalActSigned'] and sr['inspectionChecks']=={'route':False,'music':True,'star':True,'gifts':True};close_story(repair);btn(repair,'План').click();repair.locator('.room-grid button').nth(4).click();close_story(repair);btn(repair,'Утвердить дело').click();btn(repair,'Поставить печать «Утверждено»').click();close_story(repair);btn(repair,'План').click();btn(repair,'Наружная дверь — праздничная поляна').click();close_story(repair);assert btn(repair,'Музыкальная беседка ✓').is_disabled();btn(repair,'Указатель').click();expect(btn(repair,'Указатель ✓')).to_be_visible(timeout=5000);btn(repair,'Подписать итоговый акт').click();close_story(repair);assert state(repair)['finalActSigned'];assert not repair.fixture_errors,repair.fixture_errors;print('PASS UI repair edge02 only, three checks preserved, reapproval and reinspection',flush=True);repair.close();
  missing=launch_page(b,**final_snapshot,paths=ALL_ASSETS-{'assets/props/firebird_star_master.webp'});close_story(missing);btn(missing,'Ёлка').click();expect(missing.locator('.fi-live')).to_contain_text('Не удалось завершить осмотр');assert not state(missing)['inspectionChecks']['star'];assert not missing.fixture_errors,missing.fixture_errors;print('PASS missing final master refuses inspection',flush=True);missing.close();
  failed=launch_page(b,paths=set(COMMON+MAN['bayun']['assets'])-{'assets/props/bayun_stamp.webp'});close_story(failed);btn(failed,'Приступить к обязанностям').click();close_story(failed);failed.locator('#bayun-01 .by-open').click();failed.evaluate('window.failStorage=true');solve(failed,BANK['locations'][0]['tasks'][0]);expect(failed.locator('#status')).to_contain_text('Изменения не сохранены');assert state(failed)['taskStates']['bayun-01']['status']!='solved';expect(failed.locator('[data-field=field01]')).to_be_visible();failed.locator('[data-field=field01]').click();failed.locator('[data-stamp=registered]').click();failed.locator('[data-target=field01]').click();expect(failed.locator('#status')).to_contain_text('1/25 действий');assert len(state(failed)['completedActions'])==0;print('PASS missing stamp fallback + storage failure preserves disk and memory progress',flush=True);assert not failed.fixture_errors,failed.fixture_errors;failed.close();b.close()

if __name__=='__main__':run()
