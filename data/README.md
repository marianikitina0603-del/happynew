# Данные

`lesson.schema.json` и `actions.json` — неизменённые приложения v1.4. `lesson.json` (строго 25 задач) и `story.json` создаются на соответствующих этапах. Пустой или демонстрационный банк не выдаётся за production. SHA-256 файлов исходного пакета (не bankHash):

- lesson.schema.json: `e1d721ce7f119e3bb6fa4175778416d87f307a8f4da19ebca89a6f5a4a5c1fa6`
- actions.json: `ab69a87534d27826c9429ff62f5beec40e4bea76cb9d00a5dcc1e675f0aaf6cc`

Отпечаток будущего банка вычисляется по RFC 8785, не по байтам произвольного форматирования.
