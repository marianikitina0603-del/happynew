"""Run from repository root with server on localhost:8765 and Playwright installed."""
from playwright.sync_api import sync_playwright, expect
import os

URL = os.environ.get("AUKA_DEMO_URL", "http://localhost:8765/modules/auka/demo.html")

def solve(page, i, answer):
    page.locator(f'[data-task="auka-0{i}"]').click()
    expect(page.locator("#task-dialog")).to_be_visible()
    page.locator("#answer").fill(answer)
    page.locator('#task-form button[type=submit]').click()
    expect(page.locator("#task-dialog")).not_to_be_visible()

def point(page, id):
    return page.locator(f'[data-node="{id}"]')

def pair(page, i, alternative=False):
    for id in (f"P{i-1}", f"P{i}"):
        locator = page.locator(f'[data-ref-node="{id}"]') if alternative else point(page, id)
        locator.click()

def sign(page, i):
    page.locator(f'[data-sign="sign0{i}"]').click()

def count(page, n):
    for css in ("[data-edge]", "[data-sign-placed]", "[data-light]"):
        expect(page.locator(css)).to_have_count(n)
    # All committed props survive; a finished route has no temporary markers.
    if n == 5:
        expect(page.locator('[data-node]:visible')).to_have_count(0)
        expect(page.locator('[data-ref-node]:visible')).to_have_count(0)
    for sign in page.locator('[data-sign-placed]').all():
        label = sign.locator('.au-sign-text')
        expect(label).to_be_visible()
        if 'au-missing' not in (sign.get_attribute('class') or ''):
            assert label.evaluate("(e)=>getComputedStyle(e).backgroundColor") == 'rgba(0, 0, 0, 0)'
            assert label.evaluate("(e)=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return Math.abs((a.y+a.height/2-b.y)/b.height-.35)<.04}")


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=os.environ.get("CHROMIUM_PATH") or None)
    page = browser.new_page(viewport={"width":1280,"height":900})
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(URL)
    expect(page.locator(".au-room")).to_be_visible()
    count(page,0)
    page.locator('[data-task="auka-01"]').click()
    page.locator("#answer").fill("999")
    page.locator('#task-form button[type=submit]').click()
    expect(page.locator("#task-dialog")).to_be_visible()
    page.locator("#answer").fill("2")
    page.locator('#task-form button[type=submit]').click()
    expect(page.locator("#task-dialog")).not_to_be_visible()
    count(page,0)
    page.reload()
    expect(point(page,"P0")).to_be_enabled()
    point(page,"P0").click()
    point(page,"P4").click()
    count(page,0)
    point(page,"P0").click()
    point(page,"P4").click()
    expect(point(page,"P0")).to_have_class(__import__("re").compile("au-target-hint"))
    pair(page,1)
    page.locator('[data-sign="sign03"]').click()
    count(page,0)
    page.reload()
    expect(page.locator('[data-sign="sign01"]')).to_be_visible()
    sign(page,1)
    count(page,1)
    expect(point(page,"P0")).to_be_hidden()
    expect(point(page,"P1")).to_be_visible()
    page.reload()
    expect(point(page,"P0")).to_be_hidden()
    solve(page,2,"9")
    expect(page.locator('[data-ref-node="P0"]')).to_be_hidden()
    # Actual pointer drag: screen coordinates only used to hit the ID targets.
    a=point(page,"P1").bounding_box()
    b=point(page,"P2").bounding_box()
    page.mouse.move(a["x"]+a["width"]/2,a["y"]+a["height"]/2)
    page.mouse.down()
    page.mouse.move(b["x"]+b["width"]/2,b["y"]+b["height"]/2,steps=12)
    page.mouse.up()
    expect(page.locator('[data-sign="sign02"]')).to_be_visible()
    sign(page,2)
    count(page,2)
    solve(page,3,"9")
    # Keyboard alternative via native buttons.
    for id in ("P2","P3"):
        page.locator(f'[data-ref-node="{id}"]').focus()
        page.keyboard.press("Enter")
    sign(page,3)
    count(page,3)
    solve(page,4,"0,75")
    # Resize preserves normalized position and selection.
    def relative():
        return page.locator('[data-node="P3"]').evaluate("(e)=>{const a=e.getBoundingClientRect(),b=e.closest('.au-board').getBoundingClientRect();return [(a.x+a.width/2-b.x)/b.width,(a.y+a.height/2-b.y)/b.height]}")
    before=relative()
    point(page,"P3").click()
    page.set_viewport_size({"width":390,"height":844})
    after=relative()
    assert max(abs(a-b) for a,b in zip(before,after))<.01
    page.locator('[data-ref-node="P4"]').click()
    sign(page,4)
    count(page,4)
    solve(page,5,"4")
    pair(page,5,True)
    sign(page,5)
    count(page,5)
    expect(page.locator("#demo-result")).to_contain_text("Заверенная карта")
    page.reload()
    count(page,5)
    expect(page.locator('[data-task="auka-05"]')).to_be_disabled()
    page.locator("#repair").click()
    count(page,4)
    expect(point(page,"P1")).to_be_visible()
    expect(point(page,"P2")).to_be_visible()
    expect(page.locator('[data-task="auka-02"]')).to_be_disabled()
    pair(page,2,True)
    sign(page,2)
    count(page,5)
    assert not errors, errors
    # Fresh touch-only context, intentional image failures.
    touch=browser.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    t=touch.new_page()
    t.route("**/*.webp",lambda route:route.abort())
    t.goto(URL)
    expect(t.locator(".au-diorama.au-missing")).to_be_visible()
    solve(t,1,"2")
    t.locator('[data-ref-node="P0"]').tap()
    t.locator('[data-ref-node="P1"]').tap()
    t.locator('[data-sign="sign01"]').tap()
    count(t,1)
    touch.close()
    browser.close()
    print("PASS: browser, pointer drag, keyboard, touch, reload, resize, repair, fallback")
