# Этап 1 — визуальный эталон канцелярии и Кота Баюна

Статус: подготовлено к генерации кандидатов; изображений нет, утверждения нет. Источник — v1.4, раздел «Локация 01 / 05 • Графика», стр. 10; ниже полные исходные промпты, переносы строк из текстовой копии.

```text
assets/bg/bayun_room.webp
 Premium stylized 3D casual adventure game, original Slavic winter fairy-tale setting, handcrafted carved wood, brass,
 enamel, embroidered folk motifs, burgundy, pine green, warm amber and snow blue, soft cinematic lighting,
 charming readable shapes, consistent approved art direction. No modern objects, no watermarks, no letters, no
 numbers, no UI. One environment only, wide 16:9, target 1920×1080, fixed camera, readable silhouettes, reserve a
 clear lower dialogue zone and a central interaction zone. No characters or movable game pieces baked into
 background. Cozy administrative office inside the same enchanted living timber hut. Large bare work desk at center
 foreground, carved cabinets, scroll shelves, frosted window, a small plain evergreen sprig and warm stove light.
 Leave clear wall area for a later separate wreath and labels. Do not depict papers, stamp, cat or movable items on
 the main desk.

assets/characters/bayun_idle.webp
 Premium stylized 3D casual adventure game, original Slavic winter fairy-tale setting, handcrafted carved wood, brass,
 enamel, embroidered folk motifs, burgundy, pine green, warm amber and snow blue, soft cinematic lighting,
 charming readable shapes, consistent approved art direction. No modern objects, no watermarks, no letters, no
 numbers, no UI. One isolated asset only, square 1:1, target 1024×1024, genuine transparent alpha, centered
 complete silhouette, generous margins, no floor or cast shadow outside silhouette. Bayun, a large fluffy black cat
 with amber eyes, tiny round brass spectacles, embroidered burgundy waistcoat, small pine-green scarf, pompous
 seated secretary posture, full body with visible paws and tail, subtly mischievous face. Friendly stylized proportions.
```

## Контроль перед утверждением
- [ ] Фон: 16:9, целевой 1920×1080 WebP; пустой рабочий стол, свободные зоны взаимодействия и диалога, свободная стена для отдельного венка. Нет персонажей, печатей, бумаг, текста, UI и подвижных деталей.
- [ ] Баюн: 1:1, целевой 1024×1024 WebP, настоящий alpha, целиком видны лапы и хвост, поля вокруг силуэта; чёрная шерсть, янтарные глаза, латунные очки, бордовый жилет, зелёный шарф. Нет внешней тени или пола.
- [ ] Совместная компоновка на временных слоях: масштаб, ракурс, свет и палитра согласованы; персонаж не перекрывает рабочую зону. Привязку измерить по утверждённым файлам, не угадывать заранее.
- [ ] Проверить формат, фактические пиксели, вес в байтах, alpha, отсутствие обрезки; записать SHA-256 и сведения об исходнике в реестр.
- [ ] Получить явное решение автора по обоим изображениям; записать дату, версии и ссылку на коммит. Состояния sleep/hint/proud и остальные ресурсы только после проверки прототипа, с утверждёнными референсами.

## После утверждения
Прототип канцелярии на временных слоях: пять бланков, общая задача, выбор печати по памятке, отдельно solved и commit, восстановление после reload, мышь/касание/клавиатура. Проверки по НК-5; не выдавать прототип за production. До его приёмки не запускать массовую генерацию. Не добавлять новых сюжетов, задач или механик.
