"""Запуск: python -m http.server 8765; python modules/solovey/browser-test.py."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get('SOLOVEY_DEMO_URL','http://localhost:8765/modules/solovey/demo.html')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1000,'height':800},has_touch=True)
    page=context.new_page()
    page.goto(url)
    page.locator('.sv-bay').first.wait_for()
    assert page.locator('.sv-bay').count()==5
    page.locator('[data-action=channel02]').click(force=True)
    assert 'заблокирован' in page.locator('.sv-feedback').inner_text()
    for i,(answer,setting) in enumerate(zip(['1,9','7','3','32','7'],['melody','highNotes','accent','rhythm','harmony']),1):
        page.locator(f'[data-task=solovey-0{i}]').click()
        page.locator('#answer').fill('999')
        page.locator('#task-form button[type=submit]').click()
        assert page.locator('#task-dialog').is_visible()
        page.locator('#answer').fill(answer)
        page.locator('#answer').press('Enter')
        wrong=page.locator(f'.sv-option:not([data-setting={setting}])')
        wrong.click()
        assert 'Верный ответ остаётся принятым' in page.locator('.sv-feedback').inner_text()
        page.locator(f'[data-setting={setting}]').click()
        page.reload()
        page.locator(f'[data-setting={setting}]').wait_for()
        assert page.locator(f'[data-setting={setting}]').get_attribute('aria-pressed')=='true'
        page.locator(f'[data-action=channel0{i}]').focus()
        page.keyboard.press('Enter')
        assert page.locator('.sv-on').count()==i
    assert 'Лицензия' in page.locator('#demo-result').inner_text()
    page.reload()
    page.locator('.sv-on').first.wait_for()
    assert page.locator('.sv-on').count()==5
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('.sv-bay').count()==5
    page.once('dialog',lambda d:d.accept())
    page.locator('#repair').click()
    assert page.locator('.sv-on').count()==4
    page.locator('[data-setting=highNotes]').tap()
    page.locator('[data-action=channel02]').tap()
    assert page.locator('.sv-on').count()==5
    browser.close()
print('PASS: wrong lever, answer, wrong setting, reload, keyboard, touch, resize, repair')
