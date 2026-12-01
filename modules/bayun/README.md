# Канцелярия Бабы-яги — v1.4

Только комната Баюна. Отдельная демонстрация — не production. Разворачивать архив в корень happynew без переименования путей. Приложенные data/actions.json и data/lesson.schema.json совпадают по Git blob SHA с main; заменять их не требуется. Графика не входит в архив: все 6 используемых спрайтов уже имеются в репозитории. При отсутствии изображения работает CSS-подложка.

## Запуск
Из корня проекта: `python -m http.server 8765`, затем `http://localhost:8765/modules/bayun/demo.html`. Для GitHub Pages — относительный путь `modules/bayun/demo.html` от корня проекта. Не открывать file://. Демо содержит банк всех 25 задач, но показывает только пять задач Баюна. Данные не записываются в production. Сессии разделены UUID и SHA-256; новый урок не переносит результат. Экспорт — снимок в памяти, импорт и панель преподавателя в демо не реализованы (пять задач автопроверяемые).

## Интеграция host
Подключить module.css; импортировать mount из module.js. config.id='bayun', config.tasks — пять объектов из банка, config.actions — пять записей реестра, config.mode='normal' / 'repair' / 'view', config.repairActionIds — только host. При repair передавать ID в исходном порядке. Модуль не определяет повреждения. В view вызов completeLocation не выполняется.

savedState и аргумент render(nextProjection) — read-only проекция **уже проверенного** состояния host: `{taskStates: { [taskId]: {status, revision, normalizedAnswer} }, completedActions: { [actionId]: {taskId, actionId, revision, payload} }, sceneState: {fieldId: null | 'field01' | ... } }`. Это конкретизация не зафиксированного в ТЗ формата проекции: host адаптирует свою каноническую запись к этому виду. При каждом подтверждённом изменении (ответ, заполнение поля, commit, решение преподавателя) host вызывает render с новой проекцией до разрешения Promise/возврата API. Только host сохраняет подтверждение и revision; модуль не создаёт свои commits. saveSceneState принимает только `{fieldId}` для текущей solved задачи; после commit host атомарно очищает поле. Значение результата выводится из normalizedAnswer, для универсальной задачи — «Проверка пройдена». completeLocation получает `{verifiedDocs:["NG-01",...,"NG-05"]}` и повторно сверяет канонические commits. Награду application и украшения выдаёт host. СМ-01 и переходы отсутствуют.

`js/tasks.js` — общий валидатор и проверка ответов для текущей схемы, не произвольный полнофункциональный движок JSON Schema. Новые ключевые слова схемы отклоняются. Общий host, импорт, повторное teacherReview и финальная инспекция должны быть реализованы отдельно согласно НК-1–НК-5. Банк и mock не импортируются production-модулем.

## Тестирование
`node --experimental-default-type=module tests/bayun-unit.mjs`

`python tests/bayun-browser.py` (Playwright, Chromium, запущенный HTTP-сервер); можно передать URL аргументом. В браузерном сценарии заложены неверный ответ, reload после ответа, неверная печать/поле, клавиатура, мышь/drag, пять документов, повторный reload, touch и 375px. Браузерный прогон в рабочей среде не состоялся: навигация Chromium к локальному HTTP заблокирована ERR_BLOCKED_BY_ADMINISTRATOR. Поэтому внешний вид реальных изображений и интерактивные сценарии не подтверждены. Node: 9 групп PASS; независимая проверка Python jsonschema Draft202012Validator: OK. Проверки полного проекта не проводились.
