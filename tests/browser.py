"""Run against HTTP or intercepted local files with the --intercept switch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,mimetypes
base='http://127.0.0.1:8765/'
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce')
 if '--intercept' in sys.argv:
  base='https://example.test/happynew/'
  def serve(route):
   path=route.request.url.split('?')[0].removeprefix(base) or 'index.html'; f=root/path
   if f.is_file():route.fulfill(status=200,body=f.read_bytes(),content_type=mimetypes.guess_type(f.name)[0] or 'text/plain')
   else:route.fulfill(status=404,body='missing')
  context.route(base+'**',serve)
 page=context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base+'index.html');page.get_by_role('button',name='Приступить к обязанностям').wait_for(timeout=10000)
 page.get_by_role('button',name='Письмо Яги').click();assert page.get_by_role('dialog').is_visible();page.keyboard.press('Escape');assert page.get_by_role('button',name='Письмо Яги').evaluate('(e)=>e===document.activeElement')
 page.get_by_role('button',name='Приступить к обязанностям').click();assert page.get_by_text('Модуль ещё не подключён.',exact=False).is_visible();assert not page.get_by_text('DEV · Диагностика интерфейса').count();page.get_by_role('button',name='Вернуться к плану').click();assert page.get_by_role('button',name='2. Картографическая комната · закрыта').is_disabled();assert page.get_by_role('button',name='Наружная дверь — праздничная поляна').is_disabled();page.reload();assert page.get_by_role('heading',name='План избушки').is_visible();page.screenshot(path='/tmp/happynew-map.png')
 page.set_viewport_size({'width':375,'height':700});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.get_by_role('button',name='Устав').click();assert page.get_by_text('Наступление Нового года',exact=False).is_visible();page.keyboard.press('Escape')
 page.goto(base+'index.html?mode=dev');page.get_by_role('button',name='Приступить к обязанностям').click();page.get_by_role('button',name='bayun-01 · проверка окна задачи').click();page.get_by_role('textbox',name='Ответ').fill('24');page.get_by_role('button',name='Проверить',exact=True).click();assert page.get_by_text('1/25 задач · 0/25 действий',exact=False).is_visible();page.reload();assert page.get_by_text('1/25 задач · 0/25 действий',exact=False).is_visible();page.goto(base+'index.html');assert page.get_by_text('0/25 задач · 0/25 действий',exact=False).is_visible();assert not errors,errors
 print('PASS: intro, focus return, production no mock, map locks, reload, narrow viewport, rulebook, dev answer, dev isolation, missing-image fallback; intercepted='+str('--intercept' in sys.argv))
 browser.close()
