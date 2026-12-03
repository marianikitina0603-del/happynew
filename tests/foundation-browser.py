"""Browser regression of the unconnected v1.4 foundation, not real mini-games."""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("FOUNDATION_URL","http://127.0.0.1:8765/happynew/index.html")
def open_intro(page,url):
    page.goto(url,wait_until="domcontentloaded")
    expect(page.locator("#app h2")).to_have_text("Вестибюль",timeout=15000)
    expect(page.locator("#modal")).to_be_visible(timeout=15000)
    expect(page.locator("#modal-title")).to_have_text("Письмо Яги")
def close(page):
    page.locator("#modal-close").click()
    expect(page.locator("#modal")).to_be_hidden()
def start(page):
    page.get_by_role("button",name="Приступить к обязанностям",exact=True).click()
    expect(page.locator("#modal")).to_be_visible()
    close(page)
    expect(page.locator("#module-root")).to_be_visible()
def toolbar(page,name):
    return page.locator("#toolbar").get_by_role("button",name=name,exact=True)
def export_snapshot(page):
    toolbar(page,"Настройки").click()
    with page.expect_download() as downloaded:
        page.get_by_role("button",name="Экспорт снимка в памяти").click()
    result=json.loads(Path(downloaded.value.path()).read_text())
    close(page)
    return result
def assert_door_locked(page):
    expect(page.get_by_role("button",name=re.compile("Картографическая.*закрыта"))).to_be_disabled()
    expect(page.get_by_role("button",name="Наружная дверь — праздничная поляна")).to_be_disabled()
def status(page,text):
    expect(page.locator("#status")).to_contain_text(text)
def dev_answer(page):
    page.get_by_role("button",name="bayun-01 · проверка окна задачи").click()
    expect(page.locator("#modal")).to_be_visible()
    page.get_by_role("textbox",name="Ответ").fill("24")
    page.get_by_role("button",name="Проверить",exact=True).click()
    expect(page.locator("#modal")).to_be_hidden()
    status(page,"1/25 задач · 0/25 действий")

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    desktop=browser.new_context(viewport={"width":1280,"height":800},reduced_motion="reduce",accept_downloads=True)
    desktop.add_init_script("""window.__audioCreated=0;const Native=window.AudioContext;if(Native)window.AudioContext=class extends Native{constructor(...a){super(...a);window.__audioCreated++}}""")
    page=desktop.new_page()
    errors=[];urls=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:urls.append(r.url))
    open_intro(page,BASE)
    expect(page.locator(".story-speaker")).to_have_text("Событие")
    expect(page.locator(".story-text")).to_contain_text("Игрок уже в вестибюле")
    page.get_by_role("button",name="Далее",exact=True).click()
    expect(page.locator(".story-speaker")).to_have_text("Яга")
    page.get_by_role("button",name="Далее",exact=True).click()
    expect(page.locator(".story-speaker")).to_have_text("Баюн")
    close(page)
    letter=page.locator("#app button").filter(has_text="Письмо Яги")
    letter.focus();page.keyboard.press("Enter")
    expect(page.locator("#modal")).to_be_visible()
    page.keyboard.press("Escape");expect(page.locator("#modal")).to_be_hidden()
    expect(letter).to_be_focused()
    assert page.locator(".scene").evaluate("(e)=>getComputedStyle(e).aspectRatio")=="16 / 9"
    assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    expect(page.get_by_role("button",name="Выйти на поляну")).to_be_disabled()
    start(page)
    expect(page.locator("#module-root")).to_contain_text("Модуль ещё не подключён")
    assert page.get_by_role("button",name=re.compile("проверка окна задачи")).count()==0
    assert not any("/modules/" in u for u in urls),urls
    page.get_by_role("button",name="Диалог",exact=True).click()
    expect(page.locator("#modal")).to_be_visible();close(page)
    toolbar(page,"СМ-01").click()
    expect(page.locator("#modal-body article p")).to_have_count(5)
    close(page)
    toolbar(page,"Настройки").click()
    page.get_by_role("button",name="Включить звук",exact=True).click()
    expect(page.locator("#modal")).to_be_hidden()
    toolbar(page,"Настройки").click()
    page.get_by_role("button",name="Выключить звук",exact=True).click()
    expect(page.locator("#modal")).to_be_hidden()
    assert page.evaluate("window.__audioCreated")==0
    page.get_by_role("button",name="Вернуться к плану").click()
    expect(page.locator("#app h2")).to_have_text("План избушки")
    assert_door_locked(page)
    page.reload();expect(page.locator("#app h2")).to_have_text("План избушки")
    assert_door_locked(page)
    page.set_viewport_size({"width":375,"height":700})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    toolbar(page,"Устав").click()
    expect(page.locator("#modal-body")).to_contain_text("Наступление Нового года")
    page.keyboard.press("Escape");expect(page.locator("#modal")).to_be_hidden()
    print("PASS: nested HTTP path, intro and dialogue, keyboard and focus, 16:9, production no mock/modules, map locks, reload, narrow layout, rulebook, SM-01, mute/no autoplay")

    page.set_viewport_size({"width":1280,"height":800})
    open_intro(page,BASE+"?mode=dev");close(page);start(page)
    expect(page.locator("#module-root")).to_contain_text("DEV")
    page.get_by_role("button",name="bayun-02 · проверка окна задачи").click()
    expect(page.locator("#modal")).to_be_hidden()
    page.get_by_role("button",name="bayun-01 · проверка окна задачи").click()
    expect(page.locator("#modal")).to_be_visible()
    answer=page.get_by_role("textbox",name="Ответ")
    answer.fill("23");page.get_by_role("button",name="Проверить",exact=True).click()
    expect(page.locator("#modal")).to_be_visible()
    expect(page.locator("#modal-body")).to_contain_text("Проверьте ответ")
    answer.fill("24");page.get_by_role("button",name="Проверить",exact=True).click()
    expect(page.locator("#modal")).to_be_hidden()
    status(page,"1/25 задач · 0/25 действий")
    snapshot=export_snapshot(page)
    assert snapshot["completedActions"]=={} and not snapshot["approvedCase"]
    assert snapshot["taskStates"]["bayun-01"]["status"]=="solved"
    page.reload();status(page,"1/25 задач · 0/25 действий")
    page.get_by_role("button",name="Вернуться к плану").click();assert_door_locked(page)
    page.goto(BASE);status(page,"0/25 задач · 0/25 действий")
    assert_door_locked(page)
    assert not errors,errors
    print("PASS: dev task, wrong/correct answer, export, reload, no commits, production/dev isolation")

    touch=browser.new_context(viewport={"width":375,"height":740},is_mobile=True,has_touch=True,reduced_motion="reduce")
    phone=touch.new_page()
    phone.route("**/assets/bg/intro_hut.webp",lambda r:r.abort())
    open_intro(phone,BASE);phone.locator("#modal-close").tap()
    expect(phone.locator("#app .bg.missing")).to_be_visible()
    phone.get_by_role("button",name="Приступить к обязанностям",exact=True).tap()
    expect(phone.locator("#modal")).to_be_visible()
    phone.locator("#modal-close").tap()
    phone.get_by_role("button",name="Вернуться к плану").tap()
    assert_door_locked(phone)
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    toolbar(phone,"Настройки").tap()
    phone.get_by_role("button",name="Диагностика ресурсов").tap()
    expect(phone.locator("#modal-body")).to_contain_text("assets/bg/intro_hut.webp")
    print("PASS: emulated touch, narrow viewport, missing asset fallback and diagnostic path")

    blocked=browser.new_context(accept_downloads=True)
    blocked.add_init_script("""Storage.prototype.setItem=function(){throw new DOMException('test quota','QuotaExceededError')}""")
    page2=blocked.new_page()
    open_intro(page2,BASE+"?mode=dev");close(page2);start(page2)
    status(page2,"Изменения не сохранены")
    dev_answer(page2);status(page2,"Изменения не сохранены")
    memory=export_snapshot(page2)
    assert memory["taskStates"]["bayun-01"]["status"]=="solved"
    assert memory["completedActions"]=={}
    print("PASS: browser storage failure, explicit unsaved status, export from memory")
    browser.close()
