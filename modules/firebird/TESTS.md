# Световая мастерская — протокол v1.4
Дата: 2026-12-03. Демо: [GitHub Pages](https://marianikitina0603-del.github.io/happynew/modules/firebird/demo.html). Production не подключён: отдельная приёмка и интеграция всей игры впереди.

## Подтверждённые прогоны

- [GitHub Actions 47117735783](https://github.com/marianikitina0603-del/happynew/actions/runs/47117735783): success. Реальный экспорт мастера, Node.js 22 с настоящим SHA-256, тесты Host, Playwright Chromium; пять задач/commits, неверный ответ, touch, слабая/усиленная подсказка, drag, клавиатура, resize, reload, repair.
- [GitHub Actions 47118235946](https://github.com/marianikitina0603-del/happynew/actions/runs/47118235946): success. Повторный экспорт не создал изменений; оба Node-теста и расширенный браузерный тест прошли. Проверены все 6/6 реальных WebP, 5/6 при отказе загрузки одного слоя (остальной — PNG из мастера), все пять задач с отсутствующими мастером/фоном/героем/свечением, занятый слот, отсутствие шестого шага, показ исходного мастера после пяти commits, экран 360 px, reduced motion.

Подлинные строки журнала второго запуска:
```
PASS: 6 lossless WebP layers, original canvas, visible RGBA exact, no overlaps.
PASS: bank, five tasks, payload, duplicates, reload, repair, snap and synthetic pixel partition
PASS production Host API: normal, invalid payload, duplicate, repair ray02, unchanged subsequent commits.
Browser graphics: Слои исходной звезды совпали при Canvas-композиции. Проверено отдельных WebP: 6/6.
One missing WebP: Слои исходной звезды совпали при Canvas-композиции. Проверено отдельных WebP: 5/6.
PASS browser: six real WebP, wrong answer, occupied slot, touch, hints, resize, keyboard, mouse drag, reload, repair, missing assets and narrow layout
```

## Графика
- [Коммит экспорта 582b781](https://github.com/marianikitina0603-del/happynew/commit/582b781ed7e121710009d2f1f6bdf71fff2e38dd): center.webp, ray01…05.webp и geometry.json в assets/props/firebird/. Все файлы lossless, холст исходного мастера 1254×1254, без вращения или изменения размера. Сумма видимых RGBA пикселей совпадает точно, нет пересечений; RGB при alpha=0 не сравнивается. Browser Canvas также дал 0 отличий.
- geometry.json фиксирует исходные bbox, anchors и targetId. Исходный мастер имеет 27382 пикселя с alpha 1–15 из 1572516; у лучей bbox по ненулевой alpha шире видимой формы. Пример ray01: [222,33,1033,525] для alpha≥1, [498,38,755,516] для alpha≥16. Не очищали этот слабопрозрачный ореол и не меняли утверждённый исходник ради точного совпадения. Художественная приёмка краёв остаётся за автором.
- Сохранены фактические размеры ресурсов; они отличаются от целевых 1024×1024 и 1920×1080. Мастер/idle/glow 1254×1254, фон 1672×941. Проверен флаг alpha в WebP заголовках; для мастера и слоёв также прочитаны фактические alpha-каналы. См. alpha-audit.py.
- Файл свечения в нормативном assets/fx/ идентичен существующему blob в assets/props/; старый путь сохранён.

## Как повторить
Из корня репозитория, с Node 22, Python 3.12, Pillow, numpy, Playwright и Chromium:
```bash
python modules/firebird/split-star.py
python modules/firebird/alpha-audit.py
node modules/firebird/tests.mjs
node modules/firebird/tests-host.mjs
python -m http.server 8000
# В другом терминале:
python modules/firebird/browser-test.py
```
Workflow .github/workflows/firebird-verify.yml запускается вручную или при изменении самого workflow в main. Он экспортирует и проверяет только шесть слоёв и geometry.json, коммитит их только при изменениях без force-push, затем выполняет браузерные тесты. Production не подключает.

## Оставшиеся проверки
Визуальная приёмка автором, физическое устройство/реальный сенсорный экран (в CI touch эмулируется), teacherReview и смена банка/импорт на уровне всей игры, переход repair→normal при неполном прохождении через общий app, проверка финала и всей игры (25 задач), фактическая доступность публичного URL из браузера пользователя. Pages для коммита экспорта имеет success; доступ из локальной среды заблокирован. Прежние JS-изолятные тесты (90077 и 82 утверждения) теперь дополнены реальным Node/Chromium, а не заменяют его.
