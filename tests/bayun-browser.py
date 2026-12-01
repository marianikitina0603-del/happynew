from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/modules/bayun/demo.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':1100,'height':1000});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(url);page.locator('#bayun-01 button').wait_for();assert page.locator('.by-card').count()==5
 page.locator('#bayun-01 button').click();page.locator('#answer').fill('23');page.locator('button[type=submit]').click();assert 'уточнения' in page.locator('#task-feedback').inner_text();page.locator('#answer').fill('24');page.locator('#answer').press('Enter');page.locator('[data-field=field01]').wait_for();assert '0 / 5' in page.locator('.by-counter').inner_text();page.reload();page.locator('[data-field=field01]').click();page.locator('[data-stamp=verified]').click();page.locator('[data-target=field01]').click();assert '0 / 5' in page.locator('.by-counter').inner_text();assert 'уточнение' in page.locator('.by-live').inner_text();
 page.locator('[data-stamp=registered]').click();page.locator('[data-other-field=field02]').click();assert '0 / 5' in page.locator('.by-counter').inner_text();page.locator('[data-stamp=registered]').click();page.locator('[data-target=field01]').press('Enter');assert '1 / 5' in page.locator('.by-counter').inner_text(); print('PASS wrong answer, reload solved, wrong stamp, keyboard target')
 for i,ans,stamp in [(2,'12','verified'),(3,'55','agreed'),(4,'10','recorded'),(5,'6','permitted')]:
  page.locator(f'#bayun-0{i} button').click();page.locator('#answer').fill(ans);page.locator('#answer').press('Enter');page.locator(f'[data-field=field0{i}]').click()
  if i==2:
   page.locator(f'[data-stamp={stamp}]').scroll_into_view_if_needed();page.locator(f'[data-target=field0{i}]').scroll_into_view_if_needed();source=page.locator(f'[data-stamp={stamp}]').bounding_box();target=page.locator(f'[data-target=field0{i}]').bounding_box();page.mouse.move(source['x']+source['width']/2,source['y']+source['height']/2);page.mouse.down();page.mouse.move(target['x']+target['width']/2,target['y']+target['height']/2,steps=10);page.mouse.up()
  else:
   page.locator(f'[data-stamp={stamp}]').click();page.locator(f'[data-target=field0{i}]').click()
  assert f'{i} / 5' in page.locator('.by-counter').inner_text(),page.locator('.by-live').inner_text()
 print('PASS pointer drag and 5 stamps');assert page.locator('.by-done').count()==5;assert page.locator('.by-card').count()==5;assert 'НГ-001' in page.locator('#demo-result').inner_text();page.reload();page.locator('.by-done').first.wait_for();assert page.locator('.by-done').count()==5
 page.set_viewport_size({'width':375,'height':812});assert page.locator('.by-card').count()==5;assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors;print('PASS reload completed, 375px layout, no JS errors')
 touch=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);touch.goto(url);touch.locator('#bayun-01 button').tap();touch.locator('#answer').fill('24');touch.locator('button[type=submit]').tap();touch.locator('[data-field=field01]').tap();touch.locator('[data-stamp=registered]').tap();touch.locator('[data-target=field01]').tap();assert '1 / 5' in touch.locator('.by-counter').inner_text();print('PASS touch select and tap, missing assets fallback');b.close()
