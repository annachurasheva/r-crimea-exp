# ПРОМПТ ДЛЯ AI-SC: СКРИПТ ПОПОЛНЕНИЯ БИБЛИОТЕКИ ВИДЕОРЕСУРСОВ

> **Домашний репозиторий:** https://sourcecraft.dev/mem-2026/mdx-combine-clean2 — открыт для знакомства с проектом, начните с него.
> **Документы проекта:** репозиторий сайта `mem-2026/r-crimea-exp` — читайте их здесь.

Крайний принятый вариант. Отдаётся AI-SC как есть.

> **⚠️ ПЕРЕСМОТР под решения 2026-12-13 (2)–(3) (см. `PROGRESS.md`).**
> Источник правды о роликах — реестр `src/data/authors.yaml` (записи
> `type: видеоролик`), а не `video_lib`. Скрипт готовит записи **для реестра**;
> `video_lib` комбайна — только рабочая память для вставки директив.
> Сеть на сборке не используется. Выход задания ниже — фрагмент для
> `authors.yaml` (+ JSON и команда для `video_lib` как вспомогательный канал).

Учтено:
- скрипт живёт в **репозитории сайта** (Astro), не в комбайне; в комбайн ничего не пишется;
- `YT_API_KEY` не требуется: каналы YouTube — через RSS-фид, одиночные ролики — через oEmbed.

```markdown
# ЗАДАНИЕ: скрипт пополнения библиотеки видеоресурсов (video_lib)

## Контекст
Проект: блог на Astro (тема Retypeset), репозиторий сайта.
Есть отдельный репозиторий-комбайн (src/mdx-combine.html) с библиотеками
в localStorage браузера; в комбайн ничего не пишем. Нужен скрипт,
который опрашивает YouTube/RuTube без API-ключей и выдаёт JSON
для переноса человеком в localStorage комбайна.

## Что сделать
Файл `tools/fetch-video-lib.mjs` (ESM) в репозитории сайта.
Node 24.5.0, только fetch из стандартной библиотеки, без пакетов.
Ничего вне tools/ не менять.

## Вход
Аргументы командной строки: одна или несколько ссылок на каналы/ролики/
плейлисты YouTube и RuTube.

## Разбор ссылок (контракт позывных)
- YouTube канал: /@handle, /channel/UC…, /c/, /user/ → позывной UC…
- YouTube ролик: watch?v=, youtu.be/, /shorts/, /embed/, /live/ → 11 символов
  (Shorts — тоже ролики с 11-символьным id)
- YouTube плейлист: list= → в библиотеку не попадает, предупреждение
- RuTube канал: /channel/{число} → число
- RuTube ролик: /video/{32hex} → 32 hex
- RuTube плейлист: /plst/{число} → в библиотеку не попадает, предупреждение

## Источники данных (БЕЗ API-КЛЮЧЕЙ)
- Каналы YouTube: GET https://www.youtube.com/feeds/videos.xml?channel_id=UC…
  (Atom; title канала, дата published, ролики с videoId и миниатюрами).
  Для /@handle сначала найти channel_id: fetch страницы канала,
  искать "externalId" в html.
- Ролики YouTube: GET https://www.youtube.com/oembed?url=<ссылка>&format=json
  (title, author_name, thumbnail_url).
- RuTube ролик: GET https://rutube.ru/api/video/{32hex}/
  (title, description, duration, publication_ts, thumbnail_url,
  author{id,name}); при отказе повторить с заголовками
  User-Agent: Mozilla/5.0 и Referer: https://rutube.ru/;
  после второго отказа — запись в «не подтверждено».

## Структура записи video_lib (строго)
{ "id": "<slug-предложение>", "platform": "youtube|rutube",
  "level": "channel|video", "callsign": "<UC…|11|32hex|число>",
  "title": "<из API>", "url": "<исходная ссылка>",
  "owner_id": "<slug владельца канала>",
  "thumb": "<thumbnail_url, если API отдал>", "count": 0 }

Правила: id — строчные латиница+цифры+дефис; у RuTube ролика owner_id —
slug из author.name ответа API; у YouTube ролика — slug из author_name
oEmbed. Если источник не ответил — запись НЕ создавать, печатать строку
«не подтверждено: <url>» и продолжать. Позывной не изобретать: только
из ответа API или из самой ссылки по таблице выше.

## Выход
Фрагмент для реестра `src/data/authors.yaml` — записи роликов `type: видеоролик`
(+ секция «не подтверждено»). Вспомогательно — тот же массив как JSON и готовая
команда для `video_lib` комбайна (рабочая память):
localStorage.setItem('mdxc:roses:video_lib', JSON.stringify(<массив>))
и напоминание про Ctrl+R.

## Приёмка (выполнить и показать вывод)
1. node tools/fetch-video-lib.mjs "https://rutube.ru/channel/25097173/"
2. node tools/fetch-video-lib.mjs "https://www.youtube.com/@crimea_roses"
3. node tools/fetch-video-lib.mjs "https://rutube.ru/plst/1357516/"
   → плейлист только в «не подтверждено», не в библиотеке.
```

## Что остаётся руками

- Вставка JSON в localStorage и `Ctrl+R` — по выданной скриптом команде.
- Сверка `owner_id` с записями реестра `src/data/authors.yaml` (`anna-churasheva-youtube`, `efiromaslichnaya-roza-rutube`): скрипт предлагает slug, окончательное слово за человеком — `id` после публикации не переименовываются.
- YouTube Data API — необязательный резерв на будущее, если появится доступ к консоли.
