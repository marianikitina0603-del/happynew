# Контракт host и модулей v1.4

Канонический источник: НК-1–НК-5, `data/lesson.schema.json`, `data/actions.json`. В файлах нет реальных мини-игр. Все пять модулей подключаются только после отдельного согласования.

## mount

```js
export function mount(root, config, savedState, api) {
  // Инициализировать DOM и слушатели, не мутировать глобальный снимок.
  return { destroy() { /* очистка слушателей, звука, таймеров */ },
    render(nextProjection) { /* перерисовка по проекции host */ } };
}
```

`config`: `id`, `tasks[5]`, `actions[5]`, `assets` (из manifest), `rewardId`, `mode` (`normal`, `repair`, `view`), `repairActionIds` (выбирает host). `savedState` и аргумент `render` — неизменяемая проекция `{taskStates, completedActions, sceneState}`. Статусы `locked`, `ready`, `pendingTeacher`, `solved`, `committed`. `taskStates[taskId]`: status, revision, normalizedAnswer, attempts, hints. `completedActions[actionId]`: taskId, actionId, revision, lessonRevision, bankHash, payload. Полный текст решения teacherReview остаётся в host. Модуль не может инициировать repair, менять snapshot, утверждать дело, выдавать награды.

| Метод | Контракт |
|---|---|
| `requestTask(taskId)` | Promise с `status: correct / incorrect / pendingTeacher / cancelled`, при correct — normalizedAnswer. Только текущий доступный taskId; окно проверки создаёт host. Учебный ответ сам не выполняет действие. |
| `saveSceneState(patch)` | `{ok,reason?}`. Только перечисленные ниже временные поля текущего solved-шага. |
| `commitAction(actionId,payload)` | `{ok,reason?}`. Проверка модуля, текущего шага, ответа/ревизии, payloadSchema и expectedPayload. Повтор — `alreadyCommitted`. Ошибка не сбрасывает solved. |
| `completeLocation(payload)` | `{ok,reason?}`. Проверяет точное соответствие производному результату всех пяти commits; повтор идемпотентен. Не открывает комнаты по обещанию модуля. |
| `feedback(message)` | Текст в доступном status host. |

Устаревший API после ухода со сцены отзывается. `render` вызывается после изменений; при смене сцены `destroy`. Для teacherReview панель PIN принадлежит host; новое подтверждение — новая проверка снимка. Модули получают только проекцию, не PIN. Операции синхронны, кроме requestTask и review.

## Промежуточные поля

Это конкретизация не зафиксированных в ТЗ названий временных полей. Допустимы только после solved для текущего шага; `null` снимает выбор. После commit host удаляет промежуточный объект. Реальные модули не должны сохранять производные массивы.

- bayun: `fieldId` (точный ID активного поля, null). Совместимо с прототипом.
- auka: `pendingFrom`, `pendingTo` (P0…P5, null), `pendingSignId` (sign01…05, null).
- solovey: `pendingSettingId` (ожидаемая настройка текущего шага или null).
- firebird: `selectedRayId` (текущий луч, null), `placementErrors` (неотрицательное целое; не число ошибок ответа).
- koschei: `openedChestId`, `pendingGiftId` (только ID текущего шага, null).

## Производные результаты

`verifiedDocs`, `routeEdges`, `routeSigns`, `routeLights`, `activeChannels`, `settingIds`, `musicPresetId`, `placedRays`, `starMasterAsset`, `placedGiftIds`, `inventoryRows` вычисляет host из валидных commits. `musicPresetId=newYearOriginal` — временное техническое имя для будущего утверждённого оригинального пресета, не новый игровой ID; masterAsset совпадает с документацией. При подключении модуля согласовать точный формат `inventoryRows` и музыкальный пресет. Для Баюна `verifiedDocs` — массив пяти NG-ID. Для Ауки `routeEdges` — массив пяти actionId. Для Кощея `inventoryRows` — записи `{chestId,giftId,caseId}`. Документы — только пять rewardId из НК-4. СМ-01 — один повторно отображаемый HTML-бланк из производных отметок; не шестая награда.

## Сессия, сохранение, импорт

Один снимок в localStorage с ключом `projectId:lessonId:schemaVersion:lessonRevision:sessionId`. DEV добавляет пространство `dev:` и имеет иной lessonId. UUID локальный; отдельно сохраняется выбранный sessionId. Статус хранения выводится из последнего сохранения. Снимок содержит идентичность банка, псевдоним, activeScene, started, taskStates, completedActions, pendingCommits, sceneStates, everCommitted, approvedCase, inspectionChecks, finalActSigned. Подтверждение учителя связано с sessionId/taskId/revision/lessonRevision/bankHash. `everCommitted` только доказательство ранее пройденного шага для repair, не зачёт. При ошибке записи меняется память, диск остаётся прежним. Экспорт берёт память и удаляет teacher confirmation. Импорт не переносит её, сохраняет текст/комментарий и валидный ожидающий payload. Замена требует подтверждения, новый UUID по умолчанию. Другой хеш/ревизия отклоняется. Repair — пропущенный или повреждённый commit среди ранее пройденных; валидные последующие остаются. При повторном подтверждении неизменённого решения сохранённый payload может восстановить commit без жеста. Утверждение и акт сбрасываются; только затронутый осмотр снимается.

Статический сайт не обеспечивает защищённое хранение или доказательство честности ученика. Не использовать экспорт как аттестационный документ.

## Сюжетные плашки и оставшиеся модули
Обязательное дополнение: [Техническое уточнение для Ауки, Соловья, Жар-птицы и Кощея](remaining-modules-v1.4.md). Показ сюжетных реплик принадлежит общей основе, не API мини-игры. Контракт и payload не меняются.

## Граница технического режима (2026-12-03)

Host получает доверенные параметры `allowProgress` и `allowTasks` от оболочки, не от модуля. Production с `foundation-preview` или без подключённых модулей не принимает учебные ответы и commits. DEV допускает диагностику ответов, но не commits, completeLocation и восстановление pending commits. Снимки с зачётом отклоняются при импорте и открытии технической сессии; оболочка при открытии такого снимка создаёт отдельную пустую сессию, не перезаписывая прежнюю запись. Тестовые симуляции полного маршрута используют отдельный Host в Node, не API браузерного dev. Это защита логики приложения, а не криптографическое доказательство самостоятельности ученика.
