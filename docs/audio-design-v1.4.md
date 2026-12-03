# Звуковой дизайн без озвучивания реплик — дополнение к v1.4

**Яга в отпуске. Министерство сказочных дел — Новый год по всем правилам**  
Дата: 03.12.2026 · Статус: концепция утверждена автором с уточнением: без озвучивания реплик; ресурсы запланированы.  
Базовые источники: [v1.4](specification-v1.4.txt), [НК-1–НК-5](normative-contract-v1.4.txt), [API](API.md), [story.json](../data/story.json), [партитура](../modules/solovey/music.js). Снимок main: `24d74e1071c80c67458461e34689b5d35d54d7a8`.

## 1. Неизменяемые правила

Звук — представление, не механика. 5 комнат, 25 задач, 25 commits, 5 документов, 4 осмотра, итоговый акт и СМ-01 неизменны. Audio не владеет состоянием, не проверяет учебные ответы, не записывает commits, не выдаёт награды, не открывает комнаты. Все визуальные и текстовые сигналы обязательны; ни один ответ, выбор настройки или финальный осмотр не требует слуха. Учебный банк и его SHA-256 не зависят от аудио. Нет штрафов, пугающих звуков, таймера, новых реплик или сюжетных линий. Все диалоги, письмо Яги, реплики обратной связи, финал и математические задания остаются текстовыми. Не создавать речевые аудиофайлы, TTS или речевую шину. Допускаются только невербальные реакции (мурлыканье, хихиканье, вздохи, птичьи трели, приглушённый свист) без слов. Это более позднее авторское решение имеет приоритет над упоминаниями озвучивания в базовой документации v1.4; сюжетный текст сохраняется.

## 2. Звуковая режиссура

| Сцена | Фон и предметы | Мелодия |
|---|---|---|
| Вестибюль и план | Общее тихое потрескивание печки, отдельные FX | Нет |
| Баюн | Та же печка, пергамент, перо, печати, папка | Нет |
| Аука | Та же печка, указатели, фонари | Нет |
| Соловей | Та же печка, рычаги и индикаторы | Только по кнопке «Слушать», каноническая партитура |
| Жар-птица | Та же печка, лучи и сияние | Нет |
| Кощей | Та же печка, ключи, сундуки и подарки | Нет |
| Поляна | Без зацикленного фона; отдельные шаги по снегу и эффекты осмотров | Только обязательный осмотр музыкальной беседки (проверка результата Соловья), не фон |

СМ-01: на каждой новой отметке короткое шуршание и мурлыканье, не отдельное действие; после подарка сметаны — тихое довольное мурлыканье. При новом неверном ответе — нейтральный короткий отклик, не наказание. При новом правильном ответе — две ноты, отдельные от подтверждения игрового действия. После финального акта — праздник, а не шестая комната. Не добавлять массовых аплодисментов, взрывов или спасения Нового года.

## 3. Музыкальный контракт

Текущий main уже содержит **newYearOriginal**, `modules/solovey/music.js`: 8 тактов, 4/4, C major, 100 BPM, 32 доли = 19,2 секунды. Не заменять другим мотивом, не менять ID. Каналы: trumpet/melody, smallbells/highNotes, bigbell/accent, drum/rhythm, resonator/harmony. Партии и акценты берутся из notesForBeat; одна временная шкала и одинаковая фаза. Для активных каналов использовать только производные host. Фоновая музыка полностью отключена по уточнению автора. Только явное прослушивание у Соловья и обязательный осмотр его музыкальной беседки воспроизводят каноническую партитуру. Во время финального осмотра музыка сопровождает существующие визуальные индикаторы; недоступность звука не препятствует отметке. После акта отдельного повторного запуска мелодии нет. Файл финального микса — референс; в production использовать живые каналы. Синхронные stems можно отрендерить из кода, не генерировать их независимо; текущая реализация Web Audio остаётся резервом и единственным источником музыкального материала, пока экспорт не проверен. Не переносить AudioContext в сохранение.

## 4. Реестр: 82 музыкальных и звуковых ресурса

- ui: 12
- room: 30
- ambient: 7
- music: 7
- stems: 5
- reactions: 15
- finale: 6

Итого **82 исторически зарегистрированных логических ресурса**, из них 12 прежних фоновых записей исключены из production (ID сохранены для истории). Актуальный фон — только ambient.bayun, общая петля печки внутри избушки; остальные атмосферные петли и фоновые мелодии не производить и не подключать. Краткие предметные и подтверждающие звуки остаются. альтернативные кодеки не считаются отдельным творческим ресурсом. Машиночитаемый реестр: [audio-registry-v1.4.json](audio-registry-v1.4.json). Статус большинства planned; восемь локальных кандидатов отмечены в JSON, медиа ещё нет в репозитории. Путь MP3 — основной, OGG — альтернативный; для синхронных stems использовать декодированные буферы с точной длиной, при невозможности точного экспорта сохранить Web Audio. Каждый промпт ниже самостоятельный; у музыки приложить исходную партитуру/рендер как референс. Невербальные реакции — отдельные короткие эффекты без слов; они относятся к effects.

### 01. ui.click

**Файл:** `assets/audio/ui/click.mp3`  
**Событие:** accepted UI interaction · 0.15 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. A single soft rounded wooden button click, no electronic beep. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.15 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 02. ui.scroll_open

**Файл:** `assets/audio/ui/scroll_open.mp3`  
**Событие:** task modal opens · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. A rolled parchment unfurls over a wooden desk, short tactile paper rustle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 03. ui.correct

**Файл:** `assets/audio/ui/correct.mp3`  
**Событие:** newly accepted correct answer · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Two gentle ascending wooden dulcimer and bell notes, reassuring not triumphant. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 04. ui.incorrect

**Файл:** `assets/audio/ui/incorrect.mp3`  
**Событие:** incorrect answer submitted · 0.4 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft muted wooden plonk, friendly neutral response, no alarm or dissonant buzzer. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 05. ui.hint

**Файл:** `assets/audio/ui/hint.mp3`  
**Событие:** hint explicitly requested · 0.55 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Tiny ascending warm crystal glimmer. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.55 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 06. ui.document

**Файл:** `assets/audio/ui/document.mp3`  
**Событие:** new document awarded · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Parchment slides into leather folder with a small brass chime. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 07. ui.room_complete

**Файл:** `assets/audio/ui/room_complete.mp3`  
**Событие:** newly completed room · 1.3 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short original folk chamber fanfare, three warm notes, small bells, restrained. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.3 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 08. ui.door_unlock

**Файл:** `assets/audio/ui/door_unlock.mp3`  
**Событие:** new room becomes available · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Brass key turns in old wooden door lock, gentle hinge creak. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 09. ui.sm01

**Файл:** `assets/audio/ui/sm01.mp3`  
**Событие:** new SM-01 mark · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Paper rustle and tiny contented feline purr, comic understatement. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 10. ui.seal_final

**Файл:** `assets/audio/ui/seal_final.mp3`  
**Событие:** final act newly signed · 1.2 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Deep satisfying wooden stamp on parchment, followed by warm original consonant chord. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.2 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 11. ui.cancel

**Файл:** `assets/audio/ui/cancel.mp3`  
**Событие:** user closes or cancels modal · 0.3 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft parchment fold, not an error signal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.3 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 12. ui.action_wrong

**Файл:** `assets/audio/ui/action_wrong.mp3`  
**Событие:** rejected attempted game action · 0.3 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet hollow wooden tap, neutral and non-punitive. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.3 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 13. bayun.paper

**Файл:** `assets/audio/bayun/paper.mp3`  
**Событие:** document selected · 0.5 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Dry soft parchment sliding on wood. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.5 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 14. bayun.quill

**Файл:** `assets/audio/bayun/quill.mp3`  
**Событие:** valid field filled · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quill scratches briefly across parchment. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 15. bayun.stamp

**Файл:** `assets/audio/bayun/stamp.mp3`  
**Событие:** new accepted doc01–doc05 commit · 0.45 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Solid carved wooden stamp pressing wax on paper, rounded low thud. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 16. bayun.folder

**Файл:** `assets/audio/bayun/folder.mp3`  
**Событие:** new room completion animation · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Leather folder closing over paper, brass clasp. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 17. bayun.clock_tick

**Файл:** `assets/audio/bayun/clock_tick.mp3`  
**Событие:** occasional office ambience while idle · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Two subdued old wooden clock ticks. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 18. bayun.wreath

**Файл:** `assets/audio/bayun/wreath.mp3`  
**Событие:** new wreath appears · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Fir needles brushing wood and a tiny brass jingle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 19. auka.map_rustle

**Файл:** `assets/audio/auka/map_rustle.mp3`  
**Событие:** map examined · 0.55 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Heavy paper map rustling on wood. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.55 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 20. auka.marker

**Файл:** `assets/audio/auka/marker.mp3`  
**Событие:** route node selected · 0.25 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Small brass map pin taps the model base. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.25 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 21. auka.route

**Файл:** `assets/audio/auka/route.mp3`  
**Событие:** new accepted edge01–edge05 commit · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Brief magical path drawing sound, warm ascending wood and airy sparkle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 22. auka.sign

**Файл:** `assets/audio/auka/sign.mp3`  
**Событие:** new sign visible after commit · 0.35 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Tiny carved wooden sign post seating into tabletop model. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.35 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 23. auka.lantern

**Файл:** `assets/audio/auka/lantern.mp3`  
**Событие:** new light visible after commit · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Small warm lantern lights with gentle bell. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 24. auka.garland

**Файл:** `assets/audio/auka/garland.mp3`  
**Событие:** new garland appears · 0.8 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft series of three tiny festive light chimes. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.8 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 25. solovey.whistle_test

**Файл:** `assets/audio/solovey/whistle_test.mp3`  
**Событие:** authored introductory whistle moment · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Comically muffled short human whistle, soft rounded tone, no piercing high frequency or jump scare. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 26. solovey.lever

**Файл:** `assets/audio/solovey/lever.mp3`  
**Событие:** new accepted channel01–channel05 commit · 0.35 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Mechanical brass lever clicks into detent. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.35 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 27. solovey.hat_wobble

**Файл:** `assets/audio/solovey/hat_wobble.mp3`  
**Событие:** rejected lever or setting · 0.45 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet fabric wobble and paper flutter; no loud whistle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 28. solovey.indicator

**Файл:** `assets/audio/solovey/indicator.mp3`  
**Событие:** new active indicator · 0.4 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft single warm crystal ping. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 29. solovey.console

**Файл:** `assets/audio/solovey/console.mp3`  
**Событие:** module selected · 0.25 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Small brass switch contact, wood resonance. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.25 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 30. solovey.bells_decor

**Файл:** `assets/audio/solovey/bells_decor.mp3`  
**Событие:** new door bell decoration · 0.8 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Three small brass bells sway softly. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.8 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 31. firebird.wing

**Файл:** `assets/audio/firebird/wing.mp3`  
**Событие:** authored wing display · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft layered feather rustle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 32. firebird.ray_release

**Файл:** `assets/audio/firebird/ray_release.mp3`  
**Событие:** ray becomes unlocked after correct answer · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Warm airy golden shimmer. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 33. firebird.ray_pick

**Файл:** `assets/audio/firebird/ray_pick.mp3`  
**Событие:** unlocked ray selected · 0.3 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Delicate crystal pickup tick. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.3 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 34. firebird.ray_snap

**Файл:** `assets/audio/firebird/ray_snap.mp3`  
**Событие:** new accepted ray01–ray05 commit · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Single clean golden crystal chime, no harsh treble. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 35. firebird.star_complete

**Файл:** `assets/audio/firebird/star_complete.mp3`  
**Событие:** new fifth valid ray completes star · 1.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Original gentle ascending five-note sparkle into warm sustained chord. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 36. firebird.lamps

**Файл:** `assets/audio/firebird/lamps.mp3`  
**Событие:** new lamps appear · 0.8 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Two small magical flames light with soft airy glow and glass chime. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.8 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 37. koschei.keys

**Файл:** `assets/audio/koschei/keys.mp3`  
**Событие:** chest selected · 0.45 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Small heavy brass keys gently jingle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 38. koschei.lock

**Файл:** `assets/audio/koschei/lock.mp3`  
**Событие:** newly opened solved chest · 0.4 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Antique lock turns and clicks. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 39. koschei.chest_open

**Файл:** `assets/audio/koschei/chest_open.mp3`  
**Событие:** newly opened solved chest · 0.65 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short mellow creak of hinged wooden chest lid. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.65 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 40. koschei.gift_reveal

**Файл:** `assets/audio/koschei/gift_reveal.mp3`  
**Событие:** gift first appears from chest · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Warm magical sparkle, not a reward fanfare. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 41. koschei.case_place

**Файл:** `assets/audio/koschei/case_place.mp3`  
**Событие:** new accepted case01–case05 commit · 0.55 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft padded gift lands on wooden display stand, gentle confirmation. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.55 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 42. koschei.contract

**Файл:** `assets/audio/koschei/contract.mp3`  
**Событие:** new inventory row or signed gift agreement · 0.75 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Paper contract rustle and brief quill stroke. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.75 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 43. ambient.intro

**Файл:** `assets/audio/ambient/intro.mp3`  
**Событие:** vestibule active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet winter wind filtered through closed timber door, fireplace in distance. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 44. ambient.bayun

**Файл:** `assets/audio/ambient/bayun.mp3`  
**Событие:** office active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Cozy stove crackle and barely audible room tone; no ticking, voices or melody. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 45. ambient.auka

**Файл:** `assets/audio/ambient/auka.mp3`  
**Событие:** cartography room active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft wind outside frosted window and subtle miniature enchanted woodland room tone. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 46. ambient.solovey

**Файл:** `assets/audio/ambient/solovey.mp3`  
**Событие:** testing chamber active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Very quiet dampened wood and felt room tone, no musical notes or whistles. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 47. ambient.firebird

**Файл:** `assets/audio/ambient/firebird.mp3`  
**Событие:** light workshop active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Gentle hearth and subtle airy warm room tone, no distinct bell notes. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 48. ambient.koschei

**Файл:** `assets/audio/ambient/koschei.mp3`  
**Событие:** treasury active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet wood room tone, gentle distant air, no clinking foreground effects. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 49. ambient.final

**Файл:** `assets/audio/ambient/final.mp3`  
**Событие:** clearing active · 45 с · loop · ambient · file

> Create one original seamless ambience loop for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Gentle outdoor winter wind through fir trees, occasional soft snow movement, no music or crowd. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. Seamless loop, no abrupt endpoints. Duration target 45 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 50. music.intro

**Файл:** `assets/audio/music/intro.mp3`  
**Событие:** vestibule active · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Sparse mysterious winter version of the shared theme, gusli, celesta, breathy wooden flute. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 51. music.bayun

**Файл:** `assets/audio/music/bayun.mp3`  
**Событие:** office active · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Playful dignified secretary version of shared theme, pizzicato strings, gusli and soft bass. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 52. music.auka

**Файл:** `assets/audio/music/auka.mp3`  
**Событие:** cartography room active · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Light nimble woodland variation of the shared theme, wooden flute and balalaika. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 53. music.solovey

**Файл:** `assets/audio/music/solovey.mp3`  
**Событие:** testing chamber active, before musical demonstration · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Very sparse instrumental variation with plucked strings, leave space for the five-part apparatus. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 54. music.firebird

**Файл:** `assets/audio/music/firebird.mp3`  
**Событие:** light workshop active · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Airy lyrical variation, celesta, gusli and soft strings, luminous but understated. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 55. music.koschei

**Файл:** `assets/audio/music/koschei.mp3`  
**Событие:** treasury active · 38.4 с · loop · music · file

> Create one original instrumental music cue for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Dignified humorous chamber arrangement, low strings, plucked folk instruments, no ominous horror. Use supplied canonical melody reference from modules/solovey/music.js, newYearOriginal, C major, 4/4, 100 BPM; no recognizable existing songs, no vocals. Do not substitute for the five-part score. Seamless loop, no abrupt endpoints. Duration target 38.4 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean stereo WAV 48 kHz master for later encoding.

### 56. music.final

**Файл:** `assets/audio/music/final.mp3`  
**Событие:** signed final act; same canonical five channels · 19.2 с · loop · music · canonical-mix

> Render the exact five synchronized canonical stems from modules/solovey/music.js, newYearOriginal, 8 bars at 100 BPM, 19.2 seconds, no substitutions, no added melody, loop seamlessly. Preserve the active channel selection in live playback; this reference mix is not a game-state source. Clean stereo WAV 48 kHz, conservative gain, no vocals.

### 57. solovey.stem_trumpet

**Файл:** `assets/audio/solovey/stem_trumpet.mp3`  
**Событие:** validated channelId trumpet, only during explicit preview or final music · 19.2 с · loop · music · canonical-stem

> Render only the main melodic part, mellow brass from the existing original score modules/solovey/music.js (MUSIC_PRESET_ID newYearOriginal, notesForBeat). Preserve every MIDI note, rhythm and 32-beat length (19.2 seconds, 100 BPM, 4/4, C major), aligned to sample zero. Do not compose or improvise; use supplied MIDI or Web Audio render. No voice, no extra instruments, dry clean source, loop seamlessly; WAV 48 kHz. Keep the approved existing part if no new rendering is available.

### 58. solovey.stem_smallbells

**Файл:** `assets/audio/solovey/stem_smallbells.mp3`  
**Событие:** validated channelId smallbells, only during explicit preview or final music · 19.2 с · loop · music · canonical-stem

> Render only the high notes, small bells from the existing original score modules/solovey/music.js (MUSIC_PRESET_ID newYearOriginal, notesForBeat). Preserve every MIDI note, rhythm and 32-beat length (19.2 seconds, 100 BPM, 4/4, C major), aligned to sample zero. Do not compose or improvise; use supplied MIDI or Web Audio render. No voice, no extra instruments, dry clean source, loop seamlessly; WAV 48 kHz. Keep the approved existing part if no new rendering is available.

### 59. solovey.stem_bigbell

**Файл:** `assets/audio/solovey/stem_bigbell.mp3`  
**Событие:** validated channelId bigbell, only during explicit preview or final music · 19.2 с · loop · music · canonical-stem

> Render only the bass accents, soft bronze bell from the existing original score modules/solovey/music.js (MUSIC_PRESET_ID newYearOriginal, notesForBeat). Preserve every MIDI note, rhythm and 32-beat length (19.2 seconds, 100 BPM, 4/4, C major), aligned to sample zero. Do not compose or improvise; use supplied MIDI or Web Audio render. No voice, no extra instruments, dry clean source, loop seamlessly; WAV 48 kHz. Keep the approved existing part if no new rendering is available.

### 60. solovey.stem_drum

**Файл:** `assets/audio/solovey/stem_drum.mp3`  
**Событие:** validated channelId drum, only during explicit preview or final music · 19.2 с · loop · music · canonical-stem

> Render only the wooden percussion rhythm from the existing original score modules/solovey/music.js (MUSIC_PRESET_ID newYearOriginal, notesForBeat). Preserve every MIDI note, rhythm and 32-beat length (19.2 seconds, 100 BPM, 4/4, C major), aligned to sample zero. Do not compose or improvise; use supplied MIDI or Web Audio render. No voice, no extra instruments, dry clean source, loop seamlessly; WAV 48 kHz. Keep the approved existing part if no new rendering is available.

### 61. solovey.stem_resonator

**Файл:** `assets/audio/solovey/stem_resonator.mp3`  
**Событие:** validated channelId resonator, only during explicit preview or final music · 19.2 с · loop · music · canonical-stem

> Render only the crystal harmony, soft sustained tones from the existing original score modules/solovey/music.js (MUSIC_PRESET_ID newYearOriginal, notesForBeat). Preserve every MIDI note, rhythm and 32-beat length (19.2 seconds, 100 BPM, 4/4, C major), aligned to sample zero. Do not compose or improvise; use supplied MIDI or Web Audio render. No voice, no extra instruments, dry clean source, loop seamlessly; WAV 48 kHz. Keep the approved existing part if no new rendering is available.

### 62. bayun.reaction_purr

**Файл:** `assets/audio/bayun/reaction_purr.mp3`  
**Событие:** cream gift or optional idle reaction · 1.1 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short contented natural cat purr, close and soft. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.1 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 63. bayun.reaction_meow

**Файл:** `assets/audio/bayun/reaction_meow.mp3`  
**Событие:** authored sleepy cat moment · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet sleepy cat meow, not distressed. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 64. bayun.reaction_hmm

**Файл:** `assets/audio/bayun/reaction_hmm.mp3`  
**Событие:** optional hint reaction · 0.5 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Nonverbal low amused feline hum. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.5 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 65. auka.reaction_giggle

**Файл:** `assets/audio/auka/reaction_giggle.mp3`  
**Событие:** optional idle reaction · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Tiny playful forest sprite giggle, nonverbal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 66. auka.reaction_echo

**Файл:** `assets/audio/auka/reaction_echo.mp3`  
**Событие:** authored echo moment · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft nonverbal airy forest echo, no intelligible words. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 67. auka.reaction_delight

**Файл:** `assets/audio/auka/reaction_delight.mp3`  
**Событие:** new room completion reaction · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short cheerful nonverbal delighted sprite exhale. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 68. solovey.reaction_chuckle

**Файл:** `assets/audio/solovey/reaction_chuckle.mp3`  
**Событие:** optional boast reaction · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Warm nonverbal theatrical male chuckle. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 69. solovey.reaction_hmm

**Файл:** `assets/audio/solovey/reaction_hmm.mp3`  
**Событие:** wrong setting reaction · 0.5 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short comic puzzled nonverbal hum. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.5 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 70. solovey.reaction_proud

**Файл:** `assets/audio/solovey/reaction_proud.mp3`  
**Событие:** new room completion reaction · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Contented theatrical male sigh, nonverbal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 71. firebird.reaction_trill

**Файл:** `assets/audio/firebird/reaction_trill.mp3`  
**Событие:** optional idle reaction · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Graceful soft bird trill, not sharp. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 72. firebird.reaction_warm

**Файл:** `assets/audio/firebird/reaction_warm.mp3`  
**Событие:** new ray placement reaction · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet noble bird coo with a subtle airy tone. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 73. firebird.reaction_proud

**Файл:** `assets/audio/firebird/reaction_proud.mp3`  
**Событие:** new room completion reaction · 0.8 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Gentle rising bird trill, nonverbal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.8 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 74. koschei.reaction_hmm

**Файл:** `assets/audio/koschei/reaction_hmm.mp3`  
**Событие:** optional idle reaction · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Quiet dignified male considering hum, nonverbal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 75. koschei.reaction_sigh

**Файл:** `assets/audio/koschei/reaction_sigh.mp3`  
**Событие:** wrong display reaction · 0.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short restrained comic sigh, not angry. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 76. koschei.reaction_chuckle

**Файл:** `assets/audio/koschei/reaction_chuckle.mp3`  
**Событие:** cream gift moment · 0.7 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Dry friendly aristocratic chuckle, nonverbal. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.7 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 77. finale.exit_door

**Файл:** `assets/audio/finale/exit_door.mp3`  
**Событие:** first authorized exit transition · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Old timber door opens into winter air, soft hinge. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 78. finale.snow_steps

**Файл:** `assets/audio/finale/snow_steps.mp3`  
**Событие:** authorized exit to clearing · 1.3 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Three gentle footsteps crunching fresh snow. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.3 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 79. finale.route_check

**Файл:** `assets/audio/finale/route_check.mp3`  
**Событие:** new route inspection confirmed · 1.2 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Five small warm lantern chimes in sequence. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.2 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 80. finale.star_check

**Файл:** `assets/audio/finale/star_check.mp3`  
**Событие:** new star inspection confirmed · 1 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Soft luminous crystal flourish. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 81. finale.gifts_check

**Файл:** `assets/audio/finale/gifts_check.mp3`  
**Событие:** new gifts inspection confirmed · 0.9 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Gentle gift wrapping rustle and warm bell. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 0.9 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.

### 82. finale.celebration

**Файл:** `assets/audio/finale/celebration.mp3`  
**Событие:** new signed final act and celebration · 1.6 с · one-shot · effects · file

> Create one original isolated sound effect for a premium cozy stylized Slavic winter fairy-tale educational game, carved wood, brass, parchment, warm hearth, festive but calm. Short restrained festive bells and joyful nonverbal ambience, no music melody. No music unless a short described tonal accent, no intelligible speech, no modern electronic alerts. One clean event, natural decay, no long silence. Duration target 1.6 seconds. No sudden loud peaks, horror, distortion, clipping or background noise. Export clean mono WAV 48 kHz master for later encoding.


## 5. Персонажи и текстовые диалоги

Все утверждённые реплики остаются в интерфейсе без аудио. Не добавлять файлы речи, синтез речи, голосовые кнопки, речевую шину и автоматическое чтение. Невербальные реакции из реестра сохраняются как звуковые эффекты; никаких произносимых слов. Сохранять текущий текст и порядок диалогов, возможность пропуска и доступность.

## 6. Производство и оптимизация

- Исходники WAV 48 кГц, 24-bit при наличии; эффекты mono, атмосфера/музыка stereo. Экспорт MP3 (FX 64–96 kbps mono, музыка/фон 96–128 kbps stereo) и OGG Vorbis по необходимости. Не публиковать WAV-мастера. Для точных музыкальных слоёв проверить декодированную длину и отсутствие сдвига от encoder delay; при несовпадении не включать экспорт. Не отрезать хвосты, fade на стыках; не вводить лишнюю тишину.
- Цели нормализации, не гарантия комфортной громкости: музыка Соловья около −24 LUFS-I, окружение около −28; короткие FX сравнивать по воспринимаемой громкости и ограничить пики. Мастер до −1 dBTP, компрессор/лимитер на выходе; проверить на обычных колонках и наушниках, без внезапных пиков. Целевой бюджет первой загрузки аудио ≤1 МБ, всего одного набора кодеков ≤15 МБ; остальные комнаты лениво.
- Оригинальные или разрешённые для публикации ресурсы. Для каждого готового файла указать SHA-256, bytes, duration, codec, sample rate, каналы, loudness/peak, происхождение, лицензию, дату утверждения; не использовать узнаваемые песни или чужие записи без разрешения. Статусы planned → candidate → approved → encoded → verified. Реестр не меняет schema урока.
- Первый пакет: UI click/correct/incorrect/scroll_open, bayun stamp/paper, ambient bayun. Прослушать и утвердить, затем остальные. Сначала один кодек; OGG резерв при необходимости. Проверить каждую сцену на реальном устройстве.

## 7. Технический контракт интеграции

Фактическое состояние main на указанном снимке: assets/audio содержит только .gitkeep; js/audio.js имеет общий mute, play/stop и отмену ожидающего resume; modules/solovey/music.js содержит самостоятельный транспорт и партитуру; js/final-inspection.js уже использует тот же score. Расширение должно сохранить эти возможности и тесты. Не выдавать настоящее дополнение за реализованную систему.

**Предлагаемая архитектура:** один общий диспетчер js/audio.js и три независимые шины (music, effects, ambient) под master gain/limiter. Сохранить публичные setMute/stop и совместимость play(channels) при миграции; использовать существующий createMusic либо общий адаптер с одним владельцем транспорта. Ни один модуль не должен одновременно создавать вторую музыку. Сцена получает ограниченный presentation API, например `api.sound(eventId, details)`; host/оболочка определяет разрешённые события, никаких изменений НК payload. Не принимать произвольный URL из учебного банка. URL относительные к корню приложения (не /assets), registry фиксирует только разрешённые пути; демо использует mock и свои настройки. Новые API — предложение реализации, не уже существующий код.

**Громкость:** мастер mute первоначально включён (сохранить действующее muted=true до явного выбора); после явного включения рекомендуемые gains music 25%, effects 65%, ambient 20%. Отдельные три доступных ползунка 0–100; тихий урок 0/30/0, без автосброса предыдущего mute. Настройки хранятся отдельно от lesson/session/teacherReview. Нельзя сериализовать узлы аудио. При открытии задачи музыка ×0,35, ambient ×0,5, необязательные невербальные реакции приостановить; при закрытии восстановить прежние уровни только если сцена актуальна и mute снят. Все переходы плавные 150–350 мс. Разрешение звука только после явного жеста (click/tap/keyboard). Не запускать новый звук в background/hidden; остановить при уходе, destroy, reset/import/session switch и смене банка, отменять все pending resume/fetch/play; не продолжать старые эффекты после переключения. Возврат на вкладку — без самовольного возобновления.

**Маршрутизация событий:** 
- host выдаёт correct/incorrect только по новому результату requestTask; teacherReview pending — без correct до фактического подтверждения. Отмена или пустое поле не объявляется ошибкой.
- игровые FX на новые изменения после успешной проверки. commitAction.ok не равен новому commit, если уже committed/repair restored/review revalidated; сравнивать валидные до/после и контекст пользовательского жеста. При repair можно воспроизвести предметный FX на реальное новое действие, но не повторную награду/фанфару.
- действия до commit (выбор предмета, открытие solved-сундука, появление луча) — только локальный тихий эффект при фактическом переходе, не при render/hydrate. События шагов не добавляют поле в payload. Модули не вызывают host награды через аудио.
- completeLocation, SM-01, открытие двери и новый итоговый акт — на подтверждённые переходы host, однократно, не при просмотре, reload, импортированном результате или teacherReview auto-repair. На одном действии не накладывать более двух FX: приоритет печать/луч/витрина выше UI click; sign/lantern или lock/open/gift — последовательный короткий cue; room fanfare после предметного.
- при осмотре маршрута/звезды/подарков cue только из реально доступного результата; музыка из activeChannels/settingIds. Нет успешного аудио события, если осмотр отклонён. Фон может включаться по явному жесту при просмотре, награда — нет.
- диалоги остаются текстовыми; никаких событий воспроизведения речи, TTS, синтеза реплик или внешних вызовов с ученическими данными. Допустимы только короткие невербальные FX на утверждённых событиях.

**Отказоустойчивость:** при отсутствии файла, неподдерживаемом кодеке, ошибке загрузки, Web Audio denied, silent mode или offline — не задерживать host, не блокировать текст и управление. Исключить бесконечные retries, диагностировать once-per-path. Сценические токены/AbortController предотвращают гонки; отключить узлы, timers, handlers при unmount. Ограничить FX 2–3 одновременными источниками и debounce click около 100 мс; не запускать FX на перемещении pointer, resize или каждое изменение фокуса. Отдельная кнопка mute доступна клавиатурой, видимый статус, aria-label/aria-pressed; звуки не несут единственную информацию.

## 8. Готовый промпт разработчика

> Ты — разработчик образовательного статического HTML-квеста «Яга в отпуске», версия 1.4. Прочитай НК-1–НК-5, lesson.schema.json, actions.json, docs/API.md, текущие js/audio.js, js/app.js, js/dialogue.js, js/final-inspection.js, modules/solovey/music.js, module.js и tests/audio.test.js, затем это дополнение и audio-registry-v1.4.json. Расширь общий AudioManager для трёх шин, ограничителя, независимых настроек, mute, явного gesture unlock, lazy load, loop/one-shot, отмены и destroy. Подключи пять модулей через ограниченные presentation-события, невербальные реакции без слов, сохрани текстовые диалоги без озвучки, а финал к текущей newYearOriginal партитуре. Не меняй 25 task/action ID, expectedPayload, Host ownership, lesson SHA, сюжет и число осмотров. Не вводи аудио в проверку ответов. Не добавляй недоступные файлы в обязательные manifest; missing audio — неблокирующий fallback. Не смешивай demo и production. Применяй относительные пути GitHub Pages. Проводить фактические тесты mute, denied, cancel, reload, double click, repair, teacherReview, смены сессии, скрытой вкладки, пяти каналов и полного финала. Обнови журнал и фактический реестр. Не заявляй о записи или прослушивании файла без факта.

## 9. Приёмка

| Проверка | Условие PASS |
|---|---|
| Запуск | До явного включения/жеста отсутствует воспроизведение и новый контекст |
| Mute | Все три шины и Соловей немедленно замолкают; визуальный путь доступен |
| Тихий урок | Только умеренные эффекты, при этом master mute не отменяется сам |
| Задачи и диалоги | Ducking при задачах; реплики только текстом, невербальные эффекты не мешают чтению; нет файлов речи или TTS |
| Commit и reward | Повторный клик, render, reload, импорт, просмотр, repair не повторяют награду |
| Ошибка | Правильный учебный ответ сохранён; нет резкого свиста/штрафа |
| Пять партий | Совпадение ID, нот, фаз, 19,2 с, play/stop и повторное монтирование без наложения |
| Финал | Только фактические результаты; один transport; 4 осмотра доступны mute/denied; акт без нового задания |
| Отказы | 404, decode fail, unsupported, denied, storage unavailable: игра продолжается |
| Устройства | Настоящие Chrome/Firefox/Safari, touch и клавиатура, наушники, классные колонки, вложенный Pages path |
| Ресурсы | Длительность/codec/пики/loop/фактический hash/лицензия и прослушивание каждого кандидата |
| Регрессия | 25 задач/25 commits; повтор, repair, импорт, teacherReview, смена банка; unchanged schema и actions |

Этап этого коммита: документация и плановый реестр. Никаких аудиофайлов не сгенерировано и не прослушано, runtime не изменён и не протестирован. Следующий контроль — изготовление и приёмка первого пакета, затем интеграция.


## 2026-12-03 — пробный локальный пакет
Изготовлены семь процедурных кандидатов (ui.click, ui.correct, ui.incorrect, ui.scroll_open, bayun.paper, bayun.stamp, ambient.bayun) и референс music.final с нотами и ритмом текущей восьмитактовой партитуры (приближённый тембр). Переданы автору архивом Yaga_audio_candidate_pack.zip и отдельной страницей прослушивания. В реестре записаны SHA-256, длительности, размеры и цифровые пики локальных кандидатов; на момент создания пакета 133 ресурса оставались planned; после исключения озвучивания остаются 74. Все восемь MP3 декодированы FFmpeg, 48 кГц, без клиппинга декодированных семплов. Файлы пока не в репозитории; голосовые записи не созданы. Субъективное прослушивание, true peak/LUFS, стыки циклов, браузер и регрессия не проверялись. Runtime не изменён. Следующий контроль — прослушивание/отбор кандидатов, перенос принятых файлов и интеграция с регрессией.


## 2026-12-03 — авторское уточнение: без озвучивания реплик
По указанию автора исключены 59 плановых речевых клипов, все голосовые промпты, речевая шина и настройки голосов. Сохранены 82 исходных неречевых ресурса (8 локальных кандидатов и 74 planned), их ID, пути, промпты и метаданные. Невербальные реакции относятся к effects. Утверждённые диалоги остаются текстовыми, включая письмо Яги и финал. Три шины: music/effects/ambient; общий mute и тихий режим. Изменены только аудиоспецификация, реестр и журналы; story.json, runtime, банк и контракты не изменены. Проверка: 82 уникальных ID и пути, 59 речевых записей удалены, все 82 неречевых записи сохранены без изменений. Аудио не подключалось, браузерная регрессия не запускалась. Следующий контроль — прослушивание неречевого пакета и интеграция.


## 2026-12-03 — первая интеграция неречевого звука
Добавлены js/soundscape.js и tests/soundscape.test.js. Три независимые настройки, исходно mute, тихий режим, настройка отдельно от снимка; фон, короткие процедурные эффекты и существующая партитура Соловья. Привязка к подтверждённым переходам Host без изменения Host и payload; отсутствие повторных наград при repair. Процедурный банк содержит 43 эффектов, 7 атмосфер и 5 фоновых вариаций на тему существующей партитуры. В Соловье и на поляне фон не конкурирует с каноническим транспортом. Не все ресурсы реестра привязаны к событиям или созданы; процедурные звуки — кандидаты, не студийная запись, восемь ранее переданных MP3 не загружены. Текст, банк, schema, actions, Host и нотная партитура неизменны. Изолированные проверки логики нового модуля с подставным AudioContext: 6/6 PASS (JavaScript harness, не браузер и не npm test). CI на реальном checkout и слуховая приёмка пока не подтверждены. Озвучки нет.


## 2026-12-03 — авторское уточнение: единый фон печки, без фоновой музыки
Вестибюль, план и пять комнат используют одну непрерывную процедурную петлю ambient.bayun без перезапуска при переходах внутри избушки. За пределами избушки постоянный фон выключен, предметные FX сохранены. Фоновые мелодии и альтернативные атмосферы отключены; 12 прежних записей отмечены как исключённые из production без переименования ID. Партитура Соловья звучит только по явной команде в его комнате; обязательный осмотр музыкальной беседки остаётся демонстрацией того же результата по v1.4, не фоном. После итогового акта отдельная кнопка повторной музыки удалена. Три регулятора, mute, тихий режим, учебный банк, действия, сюжет и четыре осмотра сохранены. Изменены js/soundscape.js, js/final-inspection.js, tests/soundscape.test.js и аудиодокументация/журналы. Изолированная проверка с FakeContext: 8/8 PASS, в том числе неизменность источника петли между всеми внутренними сценами, отсутствие фоновых мелодий и остановка на поляне. Синтаксическая проверка финального модуля PASS. Субъективное прослушивание, полный браузерный CI и новая публикация пока не подтверждены.
