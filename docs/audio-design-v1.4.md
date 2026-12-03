# Звуковой дизайн и озвучивание — дополнение к v1.4

**Яга в отпуске. Министерство сказочных дел — Новый год по всем правилам**  
Дата: 03.12.2026 · Статус: концепция утверждена автором; конкретизация производственных параметров, ресурсы запланированы.  
Базовые источники: [v1.4](specification-v1.4.txt), [НК-1–НК-5](normative-contract-v1.4.txt), [API](API.md), [story.json](../data/story.json), [партитура](../modules/solovey/music.js). Снимок main: `24d74e1071c80c67458461e34689b5d35d54d7a8`.

## 1. Неизменяемые правила

Звук — представление, не механика. 5 комнат, 25 задач, 25 commits, 5 документов, 4 осмотра, итоговый акт и СМ-01 неизменны. Audio не владеет состоянием, не проверяет учебные ответы, не записывает commits, не выдаёт награды, не открывает комнаты. Все визуальные и текстовые сигналы обязательны; ни один ответ, выбор настройки или финальный осмотр не требует слуха. Учебный банк и его SHA-256 не зависят от аудио. Нет штрафов, пугающих звуков, таймера, новых реплик или сюжетных линий. Озвучка только дословного утверждённого текста; математические задания не озвучиваем.

## 2. Звуковая режиссура

| Сцена | Фон и предметы | Музыкальный характер |
|---|---|---|
| Вестибюль | Ветер за дверью, печь, письмо и голос Яги | Загадочный мотив |
| Баюн | Дрова, редкие часы, пергамент, перо, печати, папка | Ироничные щипковые, гусли |
| Аука | Ветер за окном, эхо, карта, указатели, фонари | Лёгкая свирель, балалайка |
| Соловей | Приглушённый свист, рычаги, индикаторы, пять инструментов | Точная оригинальная партитура |
| Жар-птица | Крылья, кристаллы, пять лучей, сияние | Воздушные струны, челеста |
| Кощей | Ключи, замок, крышка сундука, подарки, договор | Величественная камерная ирония |
| Поляна | Снег, зимний ветер, четыре осмотра, итоговая печать, мурлыканье | Собранная музыка Соловья |

СМ-01: на каждой новой отметке короткое шуршание и мурлыканье, не отдельное действие; после подарка сметаны — тихое довольное мурлыканье. При новом неверном ответе — нейтральный короткий отклик, не наказание. При новом правильном ответе — две ноты, отдельные от подтверждения игрового действия. После финального акта — праздник, а не шестая комната. Не добавлять массовых аплодисментов, взрывов или спасения Нового года.

## 3. Музыкальный контракт

Текущий main уже содержит **newYearOriginal**, `modules/solovey/music.js`: 8 тактов, 4/4, C major, 100 BPM, 32 доли = 19,2 секунды. Не заменять другим мотивом, не менять ID. Каналы: trumpet/melody, smallbells/highNotes, bigbell/accent, drum/rhythm, resonator/harmony. Партии и акценты берутся из notesForBeat; одна временная шкала и одинаковая фаза. Для активных каналов использовать только производные host. При preview/осмотре фон музыки глушится; восстановить плавно после остановки. Во время финального осмотра музыка сопровождает существующие визуальные индикаторы; недоступность звука не препятствует отметке. После акта играть ту же полную партитуру, не отдельный произвольный трек. Файл финального микса — референс; в production использовать живые каналы. Синхронные stems можно отрендерить из кода, не генерировать их независимо; текущая реализация Web Audio остаётся резервом и единственным источником музыкального материала, пока экспорт не проверен. Не переносить AudioContext в сохранение.

## 4. Реестр: 82 звуковых ресурсов + 59 голосовых клипов

- ui: 12
- room: 30
- ambient: 7
- music: 7
- stems: 5
- reactions: 15
- finale: 6

Итого **141 логических ресурсов**; альтернативные кодеки не считаются отдельным творческим ресурсом. Машиночитаемый реестр: [audio-registry-v1.4.json](audio-registry-v1.4.json). Статус большинства planned; восемь локальных кандидатов отмечены в JSON, медиа ещё нет в репозитории. Путь MP3 — основной, OGG — альтернативный; для синхронных stems использовать декодированные буферы с точной длиной, при невозможности точного экспорта сохранить Web Audio. Каждый промпт ниже самостоятельный; у музыки приложить исходную партитуру/рендер как референс. Для голоса сначала утвердить один образец тембра на существующей реплике каждого героя; дальнейшие клипы той же голосовой моделью. Реальные люди не имитируются.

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


## 5. Озвучка

Текст извлечён из актуальных story.json и утверждённых реплик ошибок v1.4 (стр. 8, 14, 20, 32); отдельная реплика перед инспекцией уже присутствует в js/app.js. Слова не переписывать. Ремарки остаются текстом, не читаются вслух. Реплики записки/зеркала могут иметь лёгкую фильтрацию только при воспроизведении. «Все» — групповой клип; «Игрок» — нейтральный голос. Слова из документов, табличек, условия задач и описания действий остаются визуальными. Одна реплика на файл; при смене страницы предыдущая останавливается; «Пропустить» немедленно прекращает голос. Ручной повтор реплики разрешён, автоматическое повторное проигрывание при загрузке сохранения нет.

### V01. Яга · intro

**Файл:** `assets/audio/voices/intro/intro_01.mp3`  
**Текст:** Отпуск согласовала. Сама себе. В трёх экземплярах.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Отпуск согласовала. Сама себе. В трёх экземплярах.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V02. Баюн · intro

**Файл:** `assets/audio/voices/intro/intro_02.mp3`  
**Текст:** А кто согласовал согласование?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «А кто согласовал согласование?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V03. Яга · intro

**Файл:** `assets/audio/voices/intro/intro_03.mp3`  
**Текст:** Теперь всё. Кощей задумал новогодние гуляния. Оформи мероприятие, проверь оборудование, утверди дело. Никого без заявления в жабу не превращай. И кота больше трёх раз не корми.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Теперь всё. Кощей задумал новогодние гуляния. Оформи мероприятие, проверь оборудование, утверди дело. Никого без заявления в жабу не превращай. И кота больше трёх раз не корми.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V04. Игрок · intro

**Файл:** `assets/audio/voices/intro/intro_04.mp3`  
**Текст:** А если не успеем?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Нейтральный молодой взрослый голос, естественный вопрос, без подражания конкретному человеку. Произнеси только текст: «А если не успеем?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V05. Яга · intro

**Файл:** `assets/audio/voices/intro/intro_05.mp3`  
**Текст:** Новый год всё равно наступит. Просто Кощей останется без официального оркестра.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Новый год всё равно наступит. Просто Кощей останется без официального оркестра.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V06. Баюн · intro

**Файл:** `assets/audio/voices/intro/intro_06.mp3`  
**Текст:** А я без официальной сметаны. Для начала нужно разрешение на оформление разрешений… Шучу. Бумага закончилась.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «А я без официальной сметаны. Для начала нужно разрешение на оформление разрешений… Шучу. Бумага закончилась.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V07. Баюн · bayun_before

**Файл:** `assets/audio/voices/bayun_before/bayun_before_01.mp3`  
**Текст:** Жалованье небольшое, зато обязанности бесконечные. Начнём с регистрации намерения встретить Новый год.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Жалованье небольшое, зато обязанности бесконечные. Начнём с регистрации намерения встретить Новый год.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V08. Кощей · bayun_before

**Файл:** `assets/audio/voices/bayun_before/bayun_before_02.mp3`  
**Текст:** Прошу согласовать гуляния. Желательно без дополнительных расходов.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Прошу согласовать гуляния. Желательно без дополнительных расходов.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V09. Баюн · bayun_before

**Файл:** `assets/audio/voices/bayun_before/bayun_before_03.mp3`  
**Текст:** У бессмертных даже список гостей отдельный. Они иногда забывают, сколько их.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «У бессмертных даже список гостей отдельный. Они иногда забывают, сколько их.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V10. Баюн · bayun_after

**Файл:** `assets/audio/voices/bayun_after/bayun_after_01.mp3`  
**Текст:** Теперь у нас официально есть право начать подготовку к получению разрешения. Аука ждёт в соседней комнате. Если скажет «налево», уточни, чьё именно лево.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Теперь у нас официально есть право начать подготовку к получению разрешения. Аука ждёт в соседней комнате. Если скажет «налево», уточни, чьё именно лево.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V11. Аука · auka_before

**Файл:** `assets/audio/voices/auka_before/auka_before_01.mp3`  
**Текст:** Я знаю все дороги в лесу! Хотя почти все.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Лёгкий высокий озорной голос лесного духа, чёткая дикция; эхо добавить отдельно очень тихо. Произнеси только текст: «Я знаю все дороги в лесу! Хотя почти все.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V12. Баюн · auka_before

**Файл:** `assets/audio/voices/auka_before/auka_before_02.mp3`  
**Текст:** Почему одна стрелка «Туда», а другая «Обратно» показывает в одну сторону?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Почему одна стрелка «Туда», а другая «Обратно» показывает в одну сторону?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V13. Аука · auka_before

**Файл:** `assets/audio/voices/auka_before/auka_before_03.mp3`  
**Текст:** Чтобы люди могли выбирать!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Лёгкий высокий озорной голос лесного духа, чёткая дикция; эхо добавить отдельно очень тихо. Произнеси только текст: «Чтобы люди могли выбирать!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V14. Баюн · auka_before

**Файл:** `assets/audio/voices/auka_before/auka_before_04.mp3`  
**Текст:** Статья третья. Тропу сначала уведомляем.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Статья третья. Тропу сначала уведомляем.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V15. Аука · auka_after

**Файл:** `assets/audio/voices/auka_after/auka_after_01.mp3`  
**Текст:** Теперь даже я не заблужусь! Хотя зачем тогда вообще ходить по лесу?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Лёгкий высокий озорной голос лесного духа, чёткая дикция; эхо добавить отдельно очень тихо. Произнеси только текст: «Теперь даже я не заблужусь! Хотя зачем тогда вообще ходить по лесу?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V16. Баюн · auka_after

**Файл:** `assets/audio/voices/auka_after/auka_after_02.mp3`  
**Текст:** На карте есть музыкальная беседка. Соловей уже принёс свой аппарат. Идём в испытательную. Аука находит среди карт СМ-01: «Маршрут доставки сметаны согласован». Баюн невозмутимо забирает лист.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «На карте есть музыкальная беседка. Соловей уже принёс свой аппарат. Идём в испытательную. Аука находит среди карт СМ-01: «Маршрут доставки сметаны согласован». Баюн невозмутимо забирает лист.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V17. Соловей · solovey_before

**Файл:** `assets/audio/voices/solovey_before/solovey_before_01.mp3`  
**Текст:** Я вообще-то заслуженный разбойник!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Басовитый артистичный мужской голос, самоуверенный, без крика. Произнеси только текст: «Я вообще-то заслуженный разбойник!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V18. Баюн · solovey_before

**Файл:** `assets/audio/voices/solovey_before/solovey_before_02.mp3`  
**Текст:** Квалификация разбойника не даёт права на концертную деятельность.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Квалификация разбойника не даёт права на концертную деятельность.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V19. Соловей · solovey_before

**Файл:** `assets/audio/voices/solovey_before/solovey_before_03.mp3`  
**Текст:** А справка о стаже свиста?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Басовитый артистичный мужской голос, самоуверенный, без крика. Произнеси только текст: «А справка о стаже свиста?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V20. Баюн · solovey_before

**Файл:** `assets/audio/voices/solovey_before/solovey_before_04.mp3`  
**Текст:** В двух экземплярах.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «В двух экземплярах.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V21. Баюн · solovey_before

**Файл:** `assets/audio/voices/solovey_before/solovey_before_05.mp3`  
**Текст:** Испытание предварительно не пройдено.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Испытание предварительно не пройдено.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V22. Соловей · solovey_after

**Файл:** `assets/audio/voices/solovey_after/solovey_after_01.mp3`  
**Текст:** Вот это я понимаю — профессиональный рост! А подпевать можно?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Басовитый артистичный мужской голос, самоуверенный, без крика. Произнеси только текст: «Вот это я понимаю — профессиональный рост! А подпевать можно?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V23. Баюн · solovey_after

**Файл:** `assets/audio/voices/solovey_after/solovey_after_02.mp3`  
**Текст:** В пределах согласованной мелодии. Теперь нужна звезда на ёлку. Жар-птица ждёт в мастерской. В папке лицензии виден СМ-01 с новой отметкой «Доставка без звукового ущерба».

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «В пределах согласованной мелодии. Теперь нужна звезда на ёлку. Жар-птица ждёт в мастерской. В папке лицензии виден СМ-01 с новой отметкой «Доставка без звукового ущерба».» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V24. Соловей · solovey_after

**Файл:** `assets/audio/voices/solovey_after/solovey_after_03.mp3`  
**Текст:** А коту тоже концерт заказывали?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Басовитый артистичный мужской голос, самоуверенный, без крика. Произнеси только текст: «А коту тоже концерт заказывали?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V25. Баюн · firebird_before

**Файл:** `assets/audio/voices/firebird_before/firebird_before_01.mp3`  
**Текст:** Происхождение пера?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Происхождение пера?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V26. Жар-птица · firebird_before

**Файл:** `assets/audio/voices/firebird_before/firebird_before_02.mp3`  
**Текст:** Моё.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Благородный мелодичный женский голос, спокойно и величественно. Произнеси только текст: «Моё.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V27. Баюн · firebird_before

**Файл:** `assets/audio/voices/firebird_before/firebird_before_03.mp3`  
**Текст:** Документально подтвердить можете?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Документально подтвердить можете?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V28. Баюн · firebird_before

**Файл:** `assets/audio/voices/firebird_before/firebird_before_04.mp3`  
**Текст:** Визуальное подтверждение принято.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Визуальное подтверждение принято.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V29. Жар-птица · firebird_before

**Файл:** `assets/audio/voices/firebird_before/firebird_before_05.mp3`  
**Текст:** Кощей назвал отсутствие украшений оптимизацией праздничных расходов!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Благородный мелодичный женский голос, спокойно и величественно. Произнеси только текст: «Кощей назвал отсутствие украшений оптимизацией праздничных расходов!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V30. Баюн · firebird_after

**Файл:** `assets/audio/voices/firebird_after/firebird_after_01.mp3`  
**Текст:** Разрешается размещение на верхушке новогодней ели. Использование в качестве солнца запрещено.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Разрешается размещение на верхушке новогодней ели. Использование в качестве солнца запрещено.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V31. Жар-птица · firebird_after

**Файл:** `assets/audio/voices/firebird_after/firebird_after_02.mp3`  
**Текст:** Даже не собиралась.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Благородный мелодичный женский голос, спокойно и величественно. Произнеси только текст: «Даже не собиралась.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V32. Баюн · firebird_after

**Файл:** `assets/audio/voices/firebird_after/firebird_after_03.mp3`  
**Текст:** Это исключительно служебное исследование.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Это исключительно служебное исследование.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V33. Кощей · koschei_before

**Файл:** `assets/audio/voices/koschei_before/koschei_before_01.mp3`  
**Текст:** Смотреть разрешаю. Трогать запрещаю. Дышать желательно осторожно.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Смотреть разрешаю. Трогать запрещаю. Дышать желательно осторожно.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V34. Баюн · koschei_before

**Файл:** `assets/audio/voices/koschei_before/koschei_before_02.mp3`  
**Текст:** Это не подарки. Это прокат. Статья девятая: подарок передаётся без обязательства возврата.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Это не подарки. Это прокат. Статья девятая: подарок передаётся без обязательства возврата.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V35. Кощей · koschei_before

**Файл:** `assets/audio/voices/koschei_before/koschei_before_03.mp3`  
**Текст:** Кто это придумал?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Кто это придумал?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V36. Баюн · koschei_before

**Файл:** `assets/audio/voices/koschei_before/koschei_before_04.mp3`  
**Текст:** Яга.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Яга.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V37. Кощей · koschei_before

**Файл:** `assets/audio/voices/koschei_before/koschei_before_05.mp3`  
**Текст:** Разумеется.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Разумеется.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V38. Кощей · koschei_after

**Файл:** `assets/audio/voices/koschei_after/koschei_after_01.mp3`  
**Текст:** Это тебе.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Это тебе.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V39. Баюн · koschei_after

**Файл:** `assets/audio/voices/koschei_after/koschei_after_02.mp3`  
**Текст:** Под расписку? С обязательством возврата?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Под расписку? С обязательством возврата?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V40. Кощей · koschei_after

**Файл:** `assets/audio/voices/koschei_after/koschei_after_03.mp3`  
**Текст:** Нет!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «Нет!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V41. Баюн · koschei_after

**Файл:** `assets/audio/voices/koschei_after/koschei_after_04.mp3`  
**Текст:** Бумаги в порядке. Теперь выездная проверка. Наружная дверь впервые разблокируется. В описи Кощей обнаруживает СМ-01 с четырьмя отметками и выводом Баюна: сметана не входит в обязательные расходы. Кощей дарит её лично, без министерской сметы. Баюн сохраняет заявление до финала.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Бумаги в порядке. Теперь выездная проверка. Наружная дверь впервые разблокируется. В описи Кощей обнаруживает СМ-01 с четырьмя отметками и выводом Баюна: сметана не входит в обязательные расходы. Кощей дарит её лично, без министерской сметы. Баюн сохраняет заявление до финала.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V42. Баюн · final_before

**Файл:** `assets/audio/voices/final_before/final_before_01.mp3`  
**Текст:** Погоди. Нужен акт выхода на выездную проверку. Ладно. Не будем доводить до абсурда. Поздно, конечно.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Погоди. Нужен акт выхода на выездную проверку. Ладно. Не будем доводить до абсурда. Поздно, конечно.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V43. Кощей · final_after

**Файл:** `assets/audio/voices/final_after/final_after_01.mp3`  
**Текст:** В честь Нового года вход бесплатный. Но это исключение!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий аристократический мужской голос, педантичный, сдержанный. Произнеси только текст: «В честь Нового года вход бесплатный. Но это исключение!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V44. Соловей · final_after

**Файл:** `assets/audio/voices/final_after/final_after_02.mp3`  
**Текст:** А теперь свистеть можно?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Басовитый артистичный мужской голос, самоуверенный, без крика. Произнеси только текст: «А теперь свистеть можно?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V45. Все · final_after

**Файл:** `assets/audio/voices/final_after/final_after_03.mp3`  
**Текст:** Только по лицензии!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Согласованная короткая групповая реплика нескольких утверждённых голосов, без крика. Произнеси только текст: «Только по лицензии!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V46. Яга · final_after

**Файл:** `assets/audio/voices/final_after/final_after_04.mp3`  
**Текст:** Ну что, всё согласовали?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Ну что, всё согласовали?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V47. Баюн · final_after

**Файл:** `assets/audio/voices/final_after/final_after_05.mp3`  
**Текст:** Всё. Осталось разрешение на праздничное настроение.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Всё. Осталось разрешение на праздничное настроение.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V48. Яга · final_after

**Файл:** `assets/audio/voices/final_after/final_after_06.mp3`  
**Текст:** Отменяю.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Отменяю.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V49. Баюн · final_after

**Файл:** `assets/audio/voices/final_after/final_after_07.mp3`  
**Текст:** Разрешение?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Разрешение?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V50. Яга · final_after

**Файл:** `assets/audio/voices/final_after/final_after_08.mp3`  
**Текст:** Бюрократию. До утра.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Бюрократию. До утра.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V51. Баюн · final_after

**Файл:** `assets/audio/voices/final_after/final_after_09.mp3`  
**Текст:** А отпуск?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «А отпуск?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V52. Яга · final_after

**Файл:** `assets/audio/voices/final_after/final_after_10.mp3`  
**Текст:** Продлеваю. С Новым годом, мои сказочные бюрократы!

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «Продлеваю. С Новым годом, мои сказочные бюрократы!» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V53. Баюн · final_after

**Файл:** `assets/audio/voices/final_after/final_after_11.mp3`  
**Текст:** Я всё это время расследовал, почему сметана не считается служебным расходом.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Я всё это время расследовал, почему сметана не считается служебным расходом.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V54. Яга · final_after

**Файл:** `assets/audio/voices/final_after/final_after_12.mp3`  
**Текст:** И каков вывод?

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Уверенный зрелый женский голос, ироничный, немного хрипловатый; естественная дикция. Произнеси только текст: «И каков вывод?» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V55. Баюн · final_after

**Файл:** `assets/audio/voices/final_after/final_after_13.mp3`  
**Текст:** Проще получить подарок.

> Создай одну чистую оригинальную русскоязычную актёрскую реплику для уютной славянской новогодней сказки, не имитируй реального человека. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Произнеси только текст: «Проще получить подарок.» Не произноси имя героя, ремарки и кавычки. Без музыки, шумов, реверберации и дополнительных слов. Один дубль, естественный темп, чистый моно WAV 48 кГц, без клиппинга. Сохрани тембр утверждённого эталона этого героя.

### V56. Баюн · feedback

**Файл:** `assets/audio/voices/feedback/bayun_error.mp3`  
**Текст:** Даже у волшебной печати есть принципы.

> Создай одну оригинальную русскоязычную реплику для сказочной игры. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Точный текст: «Даже у волшебной печати есть принципы.» Без новых слов, музыки, шумов и имитации реального человека. Моно WAV 48 кГц, без клиппинга, естественная дикция, утверждённый тембр.

### V57. Аука · feedback

**Файл:** `assets/audio/voices/feedback/auka_error.mp3`  
**Текст:** Не туда! Хотя я бы туда сходил.

> Создай одну оригинальную русскоязычную реплику для сказочной игры. Лёгкий высокий озорной голос лесного духа, чёткая дикция; эхо добавить отдельно очень тихо. Точный текст: «Не туда! Хотя я бы туда сходил.» Без новых слов, музыки, шумов и имитации реального человека. Моно WAV 48 кГц, без клиппинга, естественная дикция, утверждённый тембр.

### V58. Баюн · feedback

**Файл:** `assets/audio/voices/feedback/solovey_error.mp3`  
**Текст:** Статья пятая. Не перемещать сотрудников без письменного согласия.

> Создай одну оригинальную русскоязычную реплику для сказочной игры. Низкий бархатистый мужской голос, вальяжный секретарь, сухой юмор. Точный текст: «Статья пятая. Не перемещать сотрудников без письменного согласия.» Без новых слов, музыки, шумов и имитации реального человека. Моно WAV 48 кГц, без клиппинга, естественная дикция, утверждённый тембр.

### V59. Кощей · feedback

**Файл:** `assets/audio/voices/feedback/koschei_error.mp3`  
**Текст:** Имущество любит точность. Моё — особенно.

> Создай одну оригинальную русскоязычную реплику для сказочной игры. Низкий аристократический мужской голос, педантичный, сдержанный. Точный текст: «Имущество любит точность. Моё — особенно.» Без новых слов, музыки, шумов и имитации реального человека. Моно WAV 48 кГц, без клиппинга, естественная дикция, утверждённый тембр.


## 6. Производство и оптимизация

- Исходники WAV 48 кГц, 24-bit при наличии; эффекты/голоса mono, атмосфера/музыка stereo. Экспорт MP3 (голос/FX 64–96 kbps mono, музыка/фон 96–128 kbps stereo) и OGG Vorbis по необходимости. Не публиковать WAV-мастера. Для точных музыкальных слоёв проверить декодированную длину и отсутствие сдвига от encoder delay; при несовпадении не включать экспорт. Не отрезать хвосты, fade на стыках; не вводить лишнюю тишину.
- Цели нормализации, не гарантия комфортной громкости: речь около −20 LUFS-I, фоновая музыка около −24, окружение около −28; короткие FX сравнивать по воспринимаемой громкости и ограничить пики. Мастер до −1 dBTP, компрессор/лимитер на выходе; проверить на обычных колонках и наушниках, без внезапных пиков. Целевой бюджет первой загрузки аудио ≤1 МБ, всего одного набора кодеков ≤15 МБ; остальные комнаты лениво.
- Оригинальные или разрешённые для публикации ресурсы. Для каждого готового файла указать SHA-256, bytes, duration, codec, sample rate, каналы, loudness/peak, происхождение, лицензию, дату утверждения; не использовать узнаваемые песни или чужие голоса без разрешения. Статусы planned → candidate → approved → encoded → verified. Реестр не меняет schema урока.
- Первый пакет: UI click/correct/incorrect/scroll_open, bayun stamp/paper, ambient bayun, голосовые эталоны. Прослушать и утвердить, затем остальные. Сначала один кодек; OGG резерв при необходимости. Проверить каждую сцену на реальном устройстве.

## 7. Технический контракт интеграции

Фактическое состояние main на указанном снимке: assets/audio содержит только .gitkeep; js/audio.js имеет общий mute, play/stop и отмену ожидающего resume; modules/solovey/music.js содержит самостоятельный транспорт и партитуру; js/final-inspection.js уже использует тот же score. Расширение должно сохранить эти возможности и тесты. Не выдавать настоящее дополнение за реализованную систему.

**Предлагаемая архитектура:** один общий диспетчер js/audio.js и четыре независимые шины (music, effects, ambient, voice) под master gain/limiter. Сохранить публичные setMute/stop и совместимость play(channels) при миграции; использовать существующий createMusic либо общий адаптер с одним владельцем транспорта. Ни один модуль не должен одновременно создавать вторую музыку. Сцена получает ограниченный presentation API, например `api.sound(eventId, details)`; host/оболочка определяет разрешённые события, никаких изменений НК payload. Не принимать произвольный URL из учебного банка. URL относительные к корню приложения (не /assets), registry фиксирует только разрешённые пути; демо использует mock и свои настройки. Новые API — предложение реализации, не уже существующий код.

**Громкость:** мастер mute первоначально включён (сохранить действующее muted=true до явного выбора); после явного включения рекомендуемые gains music 25%, effects 65%, ambient 20%, voice 80%. Отдельные четыре доступных ползунка 0–100; тихий урок 0/30/0/0, без автосброса предыдущего mute. Настройки хранятся отдельно от lesson/session/teacherReview. Нельзя сериализовать узлы аудио. При открытии задачи музыка ×0,35, ambient ×0,5, голос остановить; при закрытии восстановить прежние уровни только если сцена актуальна и mute снят. При речи музыка и ambient ×0,3. Все переходы плавные 150–350 мс. Разрешение звука только после явного жеста (click/tap/keyboard). Не запускать новый звук в background/hidden; остановить при уходе, destroy, reset/import/session switch и смене банка, отменять все pending resume/fetch/play; не продолжать старый голос после переключения. Возврат на вкладку — без самовольного возобновления.

**Маршрутизация событий:** 
- host выдаёт correct/incorrect только по новому результату requestTask; teacherReview pending — без correct до фактического подтверждения. Отмена или пустое поле не объявляется ошибкой.
- игровые FX на новые изменения после успешной проверки. commitAction.ok не равен новому commit, если уже committed/repair restored/review revalidated; сравнивать валидные до/после и контекст пользовательского жеста. При repair можно воспроизвести предметный FX на реальное новое действие, но не повторную награду/фанфару.
- действия до commit (выбор предмета, открытие solved-сундука, появление луча) — только локальный тихий эффект при фактическом переходе, не при render/hydrate. События шагов не добавляют поле в payload. Модули не вызывают host награды через аудио.
- completeLocation, SM-01, открытие двери и новый итоговый акт — на подтверждённые переходы host, однократно, не при просмотре, reload, импортированном результате или teacherReview auto-repair. На одном действии не накладывать более двух FX: приоритет печать/луч/витрина выше UI click; sign/lantern или lock/open/gift — последовательный короткий cue; room fanfare после предметного.
- при осмотре маршрута/звезды/подарков cue только из реально доступного результата; музыка из activeChannels/settingIds. Нет успешного аудио события, если осмотр отклонён. Фон может включаться по явному жесту при просмотре, награда — нет.
- голоса привязать к фазе и индексу реплики parseDialogue, сверять displayText/spokenText; при несовпадении оставить текст, записать диагностику; не произносить сценарные описания. Ошибочные реплики только если уже отображаются в соответствующем модуле. Ручной повтор доступен с кнопкой. Не добавлять live TTS ученика или внешние вызовы с данными.

**Отказоустойчивость:** при отсутствии файла, неподдерживаемом кодеке, ошибке загрузки, Web Audio denied, silent mode или offline — не задерживать host, не блокировать текст и управление. Исключить бесконечные retries, диагностировать once-per-path. Сценические токены/AbortController предотвращают гонки; отключить узлы, timers, handlers при unmount. Ограничить FX 2–3 одновременными источниками и debounce click около 100 мс; не запускать FX на перемещении pointer, resize или каждое изменение фокуса. Отдельная кнопка mute доступна клавиатурой, видимый статус, aria-label/aria-pressed; звуки не несут единственную информацию.

## 8. Готовый промпт разработчика

> Ты — разработчик образовательного статического HTML-квеста «Яга в отпуске», версия 1.4. Прочитай НК-1–НК-5, lesson.schema.json, actions.json, docs/API.md, текущие js/audio.js, js/app.js, js/dialogue.js, js/final-inspection.js, modules/solovey/music.js, module.js и tests/audio.test.js, затем это дополнение и audio-registry-v1.4.json. Расширь общий AudioManager для четырёх шин, ограничителя, независимых настроек, mute, явного gesture unlock, lazy load, loop/one-shot, отмены и destroy. Подключи пять модулей через ограниченные presentation-события, озвучку к существующим репликам, а финал к текущей newYearOriginal партитуре. Не меняй 25 task/action ID, expectedPayload, Host ownership, lesson SHA, сюжет и число осмотров. Не вводи аудио в проверку ответов. Не добавляй недоступные файлы в обязательные manifest; missing audio — неблокирующий fallback. Не смешивай demo и production. Применяй относительные пути GitHub Pages. Проводить фактические тесты mute, denied, cancel, reload, double click, repair, teacherReview, смены сессии, скрытой вкладки, пяти каналов и полного финала. Обнови журнал и фактический реестр. Не заявляй о записи или прослушивании файла без факта.

## 9. Приёмка

| Проверка | Условие PASS |
|---|---|
| Запуск | До явного включения/жеста отсутствует воспроизведение и новый контекст |
| Mute | Все четыре шины и Соловей немедленно замолкают; визуальный путь доступен |
| Тихий урок | Только умеренные эффекты, при этом master mute не отменяется сам |
| Задачи и голос | Ducking, отсутствие пересечения реплик, skip/close останавливают голос |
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
Изготовлены семь процедурных кандидатов (ui.click, ui.correct, ui.incorrect, ui.scroll_open, bayun.paper, bayun.stamp, ambient.bayun) и референс music.final с нотами и ритмом текущей восьмитактовой партитуры (приближённый тембр). Переданы автору архивом Yaga_audio_candidate_pack.zip и отдельной страницей прослушивания. В реестре записаны SHA-256, длительности, размеры и цифровые пики локальных кандидатов; 133 ресурса остаются planned. Все восемь MP3 декодированы FFmpeg, 48 кГц, без клиппинга декодированных семплов. Файлы пока не в репозитории; голосовые записи не созданы. Субъективное прослушивание, true peak/LUFS, стыки циклов, браузер и регрессия не проверялись. Runtime не изменён. Следующий контроль — прослушивание/отбор кандидатов, голосовые эталоны, перенос принятых файлов и интеграция с регрессией.
