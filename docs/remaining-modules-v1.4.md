# Техническое уточнение v1.4 — оставшиеся четыре мини-игры
Дата: 2026-12-01. Применяется к auka, solovey, firebird, koschei. Дополняет основную спецификацию v1.4 и docs/API.md; не заменяет НК-1–НК-5, lesson.schema.json и actions.json. Баюн не перерабатывается.

## 1. Единая интеграция и диалоги
- Сюжет: data/story.json, поля rooms[].before/after. Общая основа js/app.js и js/dialogue.js показывает одну реплику/событие на нижней модальной плашке с именем, доступным портретом, счётчиком, «Назад», «Далее», «Пропустить». Повтор — кнопка «Диалог». Не копировать сюжет в module.js или demo. Не создавать второй диалоговый движок, не рисовать текст/плашки на фоне.
- Автопоказ host при входе без commits и после пяти валидных commits; repair без автоматического диалога комнаты. Просмотр/пропуск не меняют solved, commits, награды, доступность или СМ-01. Отметки просмотра sessionStorage изолированы по hash, sessionId и фазе; не являются учебным снимком. При отсутствии портрета использовать fallback. Не открывать учебное окно поверх сюжетного; после закрытия вернуть фокус. Проверить конкуренцию открытия окон, reload и смену сессии при интеграции.
- Модуль показывает только краткие инструкции, статусы выбора, ошибки и эффекты; feedback(message) — текст статуса host, не сюжетное окно. Учебная задача открывается только через api.requestTask(taskId), все 10 типов проверяет host. correct разрешает действие, pendingTeacher/cancelled/incorrect не разрешают. После ошибки действия solved остаётся. Не создавать собственную проверку математики в production.
- Файлы modules/<room>/module.js, module.css, demo.html, manifest.json. mount(root,config,savedState,api) возвращает render(nextProjection), destroy(). config.tasks/actions — пять записей; config.mode normal/repair/view, repairActionIds. Проекция неизменяема. Использовать DOM в root, относительные пути и CSS с областью модуля; remove listeners/timers/audio на destroy. Не изменять общий modal и toolbar.
- После самостоятельного выбора и жеста отправить фактический payload через commitAction. Не брать expectedPayload как замену выбору. Состояние мира отрисовывать только по completedActions после успешной проверки host; повтор alreadyCommitted не увеличивает прогресс. saveSceneState — только разрешённые промежуточные поля по API. completeLocation(payload) — проверка совпадения с производным результатом пяти commits, не выдача награды. Normal — следующий шаг; repair — только назначенные host повреждённые ID, валидные последующие сохраняются; view — без учебных действий. В demo отдельный mock и сессия; никаких production commits.
- На всех экранах мышь, касание, клавиатура, выбор предмета+цели вместо drag, resize с логическими координатами, видимый фокус, reduced motion, fallback ресурсов. Время/банк неизменны: пять задач и пять commits на комнату, 25 на игру. Тестировать неверный ответ, неверное действие, повтор, reload после solved и commit, repair, teacherReview, отсутствие ресурса, переход и уничтожение модуля. Проверить плашку до/после, пропуск, возврат, отсутствие наложения на окно задачи и отсутствие дублей реплик. Отдельно проверить финал из реальных результатов.
- Текущий статус: story.enabledModules пуст; foundation-preview не подключает рабочие модули. Подключать только после отдельной приёмки с рабочим банком. Визуальный прогон диалогов и браузерные регрессии не подтверждены. Не объявлять тестовый просмотр выпуском.

## 2. Аука (auka) — картографическая комната
До/после: host показывает утверждённые реплики о направлении тропы и справке; отметка СМ-01 «Маршрут доставки сметаны согласован» и гирлянда — только по завершению комнаты.
Механика: выбрать следующий участок, получить correct, выбрать следующую точку и знак из двух подписанных вариантов; соединить с предыдущей. Один commit добавляет ребро, конкретный знак и фонарь. Мостик неподвижен. Узлы P0…P5, координаты 0–1 на утверждённом макете; SVG-линии, не пиксельная проверка маршрута.
| taskId | actionId | from → to | signId / надпись | lightId |
|---|---|---|---|---|
| auka-01 | edge01 | P0 → P1 | sign01 / К поляне | light01 |
| auka-02 | edge02 | P1 → P2 | sign02 / Ельник | light02 |
| auka-03 | edge03 | P2 → P3 | sign03 / Мостик | light03 |
| auka-04 | edge04 | P3 → P4 | sign04 / К ёлке | light04 |
| auka-05 | edge05 | P4 → P5 | sign05 / Вход | light05 |
Payload: {from,to,signId,lightId}. Временные поля pendingFrom, pendingTo, pendingSignId (или null). Неверную линию/знак убрать, ранее принятые участки сохранить; после повторной ошибки подсветить допустимую точку. Краткое feedback «Не туда! Хотя я бы туда сходил» допустимо как реакция, без повторения сюжетного диалога.
Результат: routeEdges (actionId), routeSigns, routeLights из валидных commits; заверенная карта. Осмотр воспроизводит пять знаков и фонарей. Тесты: неверная точка/знак, разрыв, удаление edge02 при сохранённых edge03–05, пересчёт routeLights, reload/resize.
Ресурсы: assets/bg/auka_room.webp; assets/characters/auka_idle.webp, auka_peek.webp, auka_hint.webp, auka_proud.webp; assets/props/auka_diorama.webp, auka_sign.webp, auka_lantern.webp, auka_bridge.webp, auka_garland.webp, auka_marker.webp.

## 3. Соловей (solovey) — испытательная комната
До/после: host показывает реплики о лицензии и профессиональном росте; отметка СМ-01 «Доставка без звукового ущерба», декоративные колокольчики и лицензия по завершению.
Механика: после correct выбрать одну из двух подписанных настроек по карточке назначения, затем перевести рычаг. Неверный вариант не включает канал. Каждый принятый канал даёт партию общей оригинальной мелодии и видимые индикаторы.
| taskId | actionId | channelId | settingId | Выбор / отвлекающий вариант |
|---|---|---|---|---|
| solovey-01 | channel01 | trumpet | melody | Мелодия / Удар |
| solovey-02 | channel02 | smallbells | highNotes | Высокие ноты / Бас |
| solovey-03 | channel03 | bigbell | accent | Акцент / Частая дробь |
| solovey-04 | channel04 | drum | rhythm | Ритм / Протяжная нота |
| solovey-05 | channel05 | resonator | harmony | Согласованное сопровождение / Усиление свиста |
Payload: {channelId,settingId,on:true}. Временное поле pendingSettingId (только ожидаемая настройка или null; неверный выбор остаётся локальной реакцией). Принятый рычаг не выключать. Ошибка — короткое покачивание шапки/чайника, без резкого звука; solved сохраняется.
Звук: оригинальные пять синхронных партий, запуск по жесту, mute, stop/unmount, без наложения циклов. Звук не обязателен: лампочка, подпись, движение. Учитывать отказ AudioContext; не сериализовать его. Результат activeChannels, settingIds, musicPresetId из утверждённой конфигурации host (newYearOriginal пока технический пресет). Осмотр воспроизводит те же партии. Тесты: неправильная настройка, двойная активация, mute, отказ аудио, уход, reload и визуальная проверка без звука.
Ресурсы: assets/bg/solovey_room.webp; assets/characters/solovey_idle.webp, solovey_boast.webp, solovey_test.webp, solovey_proud.webp; assets/props/solovey_frame.webp, solovey_trumpet.webp, solovey_smallbells.webp, solovey_bigbell.webp, solovey_drum.webp, solovey_resonator.webp, solovey_lever.webp, solovey_hat.webp, solovey_bells_decor.webp.

## 4. Жар-птица (firebird) — световая мастерская
До/после: host показывает реплики о происхождении пера и запрете использовать звезду как солнце; отметка СМ-01 «Освещение миски соответствует нормам», светильник и сертификат после завершения.
Механика: пять лучей вокруг неподвижного центра, без вращения. После correct разблокировать очередной луч; выбрать и перетащить или нажать деталь и цель. Слабая статическая подсветка цели при первом выборе; после второй ошибки размещения яркий контур и стрелка. Неверный/занятый слот — возврат в лоток без новой задачи. Принятый луч неподвижен.
| taskId | actionId | rayId | targetId |
|---|---|---|---|
| firebird-01 | ray01 | ray01 | slot01 |
| firebird-02 | ray02 | ray02 | slot02 |
| firebird-03 | ray03 | ray03 | slot03 |
| firebird-04 | ray04 | ray04 | slot04 |
| firebird-05 | ray05 | ray05 | slot05 |
Payload: {rayId,targetId}. Временные поля selectedRayId (или null), placementErrors (ошибки размещения, не ответа). Проверить жест/зону притяжения локально, ID — в host. Подсветка по выбору, после успеха убрать подсказку. Сохранять логические привязки при resize.
Из одного firebird_star_master.webp выделить center.webp и ray01.webp…ray05.webp в assets/props/firebird/. Верхний луч вертикальный, далее по часовой стрелке, 72°. Измерить bounding boxes/anchor, сохранить прозрачность и проверить пиксельную стыковку. Не генерировать лучи отдельно.
Результат placedRays, starMasterAsset из утверждённой конфигурации host; показать исходный мастер со свечением после пяти commits. Финал использует тот же мастер. Тесты: неверный слот, слабая/усиленная подсветка, touch/keyboard/resize, reload до/после установки, отсутствие дублей, совпадение слоёв.
Ресурсы: assets/bg/firebird_room.webp; assets/characters/firebird_idle.webp, firebird_wing.webp, firebird_hint.webp, firebird_proud.webp; assets/props/firebird_star_master.webp, firebird_certificate.webp, firebird_lamp_decor.webp; assets/fx/firebird_star_glow.webp; детали в assets/props/firebird/.

## 5. Кощей (koschei) — временная сокровищница
До/после: host показывает диалог о подарке без возврата, затем вручение сметаны; отметка СМ-01 «Сметана не входит в обязательные расходы», опись и праздничные подарки по завершению. Сметана — сюжетный подарок без задачи/commit.
Механика: выбрать сундук, correct, открыть, получить подарок с этикеткой, самостоятельно выбрать подписанную витрину. Commit только после верного размещения. Открытый сундук и подарок в лотке сохраняются после ошибочного выбора; пять размещённых предметов видны.
| taskId | actionId | chestId | giftId | caseId |
|---|---|---|---|---|
| koschei-01 | case01 | chest01 | gift_apple | case01 |
| koschei-02 | case02 | chest02 | gift_mirror | case02 |
| koschei-03 | case03 | chest03 | gift_tablecloth | case03 |
| koschei-04 | case04 | chest04 | gift_boots | case04 |
| koschei-05 | case05 | chest05 | gift_yarn | case05 |
Payload: {chestId,giftId,caseId}. Временные поля openedChestId, pendingGiftId (текущие ID или null). Неверная/занятая витрина — вернуть подарок в лоток, не закрывать сундук, сохранить solved. Открытые/закрытые спрайты совпадают по ракурсу и привязке.
Результат placedGiftIds и inventoryRows (записи {chestId,giftId,caseId}) из commits. Host выводит пять строк описи, выдаёт документ, показывает итоговую плашку и отдельно предлагает утвердить дело после 25 задач, 25 commits и пяти документов. Только host открывает наружную дверь; четыре осмотра, акт и сертификат без новых задач. Тесты: неверная/занятая витрина, повторное открытие, reload с подарком в лотке, пять строк описи, сметана не входит в учёт, запрет преждевременного выхода.
Ресурсы: assets/bg/koschei_room.webp; assets/characters/koschei_idle.webp, koschei_suspicious.webp, koschei_count.webp, koschei_gift.webp; assets/props/koschei_chest_closed.webp, koschei_chest_open.webp, koschei_case.webp, gift_apple.webp, gift_mirror.webp, gift_tablecloth.webp, gift_boots.webp, gift_yarn.webp, gift_sourcream.webp, koschei_gifts_decor.webp.
