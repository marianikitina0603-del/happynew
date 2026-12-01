# Яга в отпуске. Министерство сказочных дел

Новогодний эпизод: «Новый год по всем правилам».

Версия спецификации: **v1.4**. Ветка: `main`. Статус: универсальная HTML-основа, технический кандидат, не готовая игра.

Пять учебных комнат внутри избушки, 25 задач и 25 игровых commits; финальная инспекция без дополнительных учебных заданий. Новый год не требуется спасать.

## Документы
- [Статус проекта](docs/project-status.md)
- [Реестр графики](docs/asset-registry.md)
- [Журнал изменений](CHANGELOG.md)
- [Эталон канцелярии и Баюна](docs/visual-reference.md)
- [Спецификация v1.4 (текстовая копия)](docs/specification-v1.4.txt)
- [НК-1–НК-5 (выдержка)](docs/normative-contract-v1.4.txt)
- [Схема урока](data/lesson.schema.json) и [реестр действий](data/actions.json)

## Структура
```
assets/{bg,characters,props,fx,audio}/
data/                 # обязательные контракты, технический банк и сценарий
js/                   # app, host, tasks, storage, audio
styles/               # app.css
modules/{bayun,auka,solovey,firebird,koschei}/
docs/                 # спецификация, журналы и эталон
tests/                # контроль качества
```

## Запуск основы v1.4

Из корня проекта: `python -m http.server 8765`, затем http://localhost:8765/index.html. DEV — http://localhost:8765/index.html?mode=dev. HTTP localhost или HTTPS; file:// не поддерживается. Сборщик и внешние зависимости не нужны.

Production: только чистый контейнер, `data/story.json` содержит пустой `enabledModules`. Прототип Баюна и его demo не подключаются. `data/lesson.json` — технический банк foundation-preview с 25 примерами, не утверждённый урок. DEV — отдельный банк, namespace и диагностика окна задачи, без commits. Реальный банк и модули подключаются после приёмки. Не публиковать PIN и данные учеников.

`npm test` (Node 22): 21/21 тестов host и валидатора PASS. `python tests/browser.py` — тест интерфейса (Playwright, Chromium, сервер на 8765); в текущей среде навигация заблокирована. Не считать тесты ядра прохождением готовой игры.

- [API host и модулей](docs/API.md)
- [Фактические результаты и ограничения](docs/STATUS.md)
- [Сверка путей графики](docs/foundation-assets.md)
- [Протокол Node](tests/results.txt)
- [Протокол браузера](tests/browser-results.txt)

Для нового банка обновить lessonRevision или lessonId и отпечаток: `node tools/hash-bank.mjs data/lesson.json`. Старые сессии другого хеша/ревизии не переносить. Следующий контроль — браузерная и визуальная приёмка, затем остальные ресурсы и пять модулей. Публикация через GitHub Pages отдельно после приёмки.
