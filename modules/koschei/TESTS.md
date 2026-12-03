# Сокровищница v1.4 — проверка и запуск

Из корня репозитория: `python -m http.server 8000`, затем открыть http://localhost:8000/modules/koschei/demo.html. Node: `node modules/koschei/tests.mjs`. Браузер: `python -m pip install playwright`, `python -m playwright install chromium`, `python modules/koschei/browser-test.py`.

Демо использует отдельный адаптер к общему Host с отдельным банком и хранилищем demo-only; предыдущие 20 действий — валидируемые тестовые условия, не выдаваемые ученику задачи. Production импортирует только module.js. Утверждение дела и опись принадлежат Host; production не включён автоматически. Сметана не является предметом этой механики. Временное состояние соответствует docs/API.md: openedChestId и pendingGiftId, solved/opened/placedGiftIds выводятся из проекции, не записываются как независимые флаги.

Фактически выполнено в JS-изоляте: validateConfig, допустимое размещение, неверная витрина и неверный giftId (включая совпадающие ответы), пять строк и выбор repair. Полный Node и браузерные сценарии добавлены, но не запущены в этом окружении (нет локального доступа к GitHub). Визуальный контроль WebP/alpha, touch и интеграция с production UI остаются открытыми. Сцена использует процентную компоновку, привязки уточнить на визуальной приёмке.
