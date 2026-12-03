"""Run from repo root: python -m http.server 8000, then python modules/koschei/browser-test.py."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1100,"height":800},has_touch=True)
    url="http://localhost:8000/modules/koschei/demo.html"
    page.goto(url)
    page.locator("#chest01").wait_for()
    assert page.locator(".ko-chest").count()==5
    assert page.locator(".ko-case").count()==5
    assert page.locator("#approve").is_disabled()
    for i,answer in enumerate([12,90,3,12,30],1):
        chest=page.locator(f"#chest0{i}")
        chest.click()
        if i==1:
            page.locator("#answer").fill("0")
            page.get_by_role("button",name="Проверить",exact=True).click()
            assert page.locator("#task-dialog").is_visible()
        page.locator("#answer").fill(str(answer))
        page.get_by_role("button",name="Проверить",exact=True).click()
        assert page.locator(".ko-item").is_hidden()
        chest.click()
        assert page.locator(".ko-item").is_visible()
        chest.click()
        assert page.locator(".ko-item").count()==1
        page.reload()
        page.locator(".ko-item:visible").wait_for()
        page.locator(".ko-item").tap()
        page.locator(f"#case0{(i%5)+1}").tap()
        assert page.locator(".ko-item").is_visible()
        if i>1:
            page.locator("#case01").tap()
            assert "занята" in page.locator(".ko-status").inner_text()
        if i==2:
            source=page.locator(".ko-item").bounding_box()
            target=page.locator("#case02").bounding_box()
            page.mouse.move(source["x"]+source["width"]/2,source["y"]+source["height"]/2)
            page.mouse.down()
            page.mouse.move(target["x"]+target["width"]/2,target["y"]+target["height"]/2,steps=12)
            page.mouse.up()
        else:
            page.set_viewport_size({"width":650,"height":800})
            page.locator(f"#case0{i}").focus()
            page.keyboard.press("Enter")
        assert f"{i} / 5" in page.locator(".ko-count").inner_text()
    assert page.locator("#demo-inventory li").count()==5
    assert page.locator("#demo-inventory li").all_text_contents()==["Молодильное яблоко","Волшебное зеркало","Скатерть-самобранка","Сапоги-скороходы","Клубок-путеводитель"]
    page.locator("#approve").click()
    assert "Дело утверждено" in page.locator("#demo-result").inner_text()
    page.reload()
    assert page.locator("#demo-inventory li").count()==5
    page.on("dialog",lambda d:d.accept())
    page.locator("#repair").click()
    assert page.locator("#approve").is_disabled()
    assert page.locator("#demo-inventory li").count()==4
    page.locator("#chest02").click()
    page.locator(".ko-item").tap()
    page.locator("#case02").tap()
    assert page.locator("#demo-inventory li").count()==5
    narrow=browser.new_page(viewport={"width":360,"height":800},has_touch=True,reduced_motion="reduce")
    narrow.route("**/assets/props/*.webp",lambda r:r.abort())
    narrow.goto(url)
    narrow.locator("#chest01 .ko-fallback:visible").wait_for()
    assert narrow.evaluate("document.documentElement.scrollWidth <= innerWidth")
    narrow.locator("#chest01").tap()
    narrow.locator("#answer").fill("12")
    narrow.get_by_role("button",name="Проверить",exact=True).click()
    narrow.locator("#chest01").tap()
    narrow.locator(".ko-item").tap()
    narrow.locator("#case01").tap()
    assert "1 / 5" in narrow.locator(".ko-count").inner_text()
    browser.close()
print("PASS browser: normal, reload, wrong/occupied, touch, keyboard, resize, exact inventory, approval, repair, fallback")
