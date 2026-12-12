# TASK-003: VideoObject JSON-LD — надстройка существующего генератора

**Контекст:**
Блог «Розы Крыма» (Astro 6, тема Retypeset). Статья уже отдаёт JSON-LD Article
с author/sourceOrganization (Head.astro, prop authorsJsonLd). Видео-линия —
третья сущность того же генератора (REGULATION-CONVERSION.md, шаг 3; решения —
docs/archive/README-2.md). Видимой карточки НЕ нужно: плеер уже видимая часть.

**Требования:**
- Node 24.5.0; сборку в песочнице НЕ запускать (сеть недоступна).
- Принцип неинвазивности: только аддоны; без video_source всё работает как раньше.
- Отдать: полные содержимые изменённых/новых файлов + комментарий + риски.

## Точки входа (прочитать сначала)

1. src/content.config.ts — схема posts (authorIds уже есть).
2. src/layouts/Head.astro — блок JSON-LD Article и prop authorsJsonLd.
3. src/pages/[...lang]/posts/[slug].astro — откуда передаются props в Head.
4. src/utils/author.ts — как строится authorsJsonLd из реестра (образец стиля).
5. src/data/authors.yaml — записи каналов: efiromaslichnaya-roza-rutube,
   anna-churasheva-youtube (type: персона, schema_type: Person).

## Сделать (4 касания)

### 1. content.config.ts
В схему posts добавить ОДНО optional-поле:
video_source: z.string().optional()
(soft resolve: пустое/отсутствует = нет видео-линии).

### 2. Новый файл src/utils/video.ts (изолированный аддон)
Экспорт: buildVideoJsonLd(rawBody: string, videoSourceId: string | undefined,
authors: записи реестра): Promise<object[]>

Логика:
- Сканировать rawBody регулярками:
  ::rutube{id="HEX32"} -> /::rutube\{id="([0-9a-f]{32})"[^}]*\}/gi
  ::youtube{id="ID11"} -> /::youtube\{id="([A-Za-z0-9_-]{11})"[^}]*\}/gi
- Если директив нет — вернуть [].
- Если директивы есть, но video_source не задан — console.warn
  ('video-jsonld: есть видео, но нет video_source — VideoObject пропущен') и [].
- Для каждого rutube-id: GET https://rutube.ru/api/video/{id}/
  (title, description, thumbnail_url, publication_ts); при отказе — ОДИН повтор
  с заголовками User-Agent: Mozilla/5.0 и Referer: https://rutube.ru/;
  после отказа — warn ('video-jsonld: rutube {id} — метаданные не получены,
  VideoObject пропущен') и пропуск записи. Таймаут 5 секунд на запрос.
- Для каждого youtube-id: GET https://www.youtube.com/oembed?url=
  https://www.youtube.com/watch?v={id}&format=json (title, thumbnail_url);
  при отказе — warn и пропуск. uploadDate/description для YouTube в v1 НЕ добыть
  без ключа — не выдумывать, опустить (документированный пробел, итерация 2).
- Сборка объекта VideoObject:
  { '@type': 'VideoObject',
    name: title из API,
    description: description из API, обрезанный до 500 символов (для rutube),
    thumbnailUrl: thumbnail_url/thumbnail_url,
    uploadDate: publication_ts в ISO (только rutube),
    embedUrl: https://rutube.ru/play/embed/{id} | https://www.youtube.com/embed/{id},
    url: https://rutube.ru/video/{id}/ | https://www.youtube.com/watch?v={id},
    isFamilyFriendly: true,
    author и publisher: из записи реестра video_source:
      { '@type': record.schema_type || 'Person', name: record.name,
        ...(record.url && { url: record.url }),
        ...(record.sameAs?.length && { sameAs: record.sameAs }) } }
  Если записи video_source нет в реестре — warn и отдать VideoObject
  БЕЗ author/publisher (soft resolve, сборку не ронять).
- Кэша в v1 НЕТ (итерация 2); каждый рендер = свежие запросы.

### 3. src/pages/[...lang]/posts/[slug].astro
Вызвать buildVideoJsonLd(post.body или эквивалент сырого markdown,
post.data.video_source, записи коллекции authors); результат передать
в Head новым prop videoJsonLd (массив, по умолчанию []).

### 4. src/layouts/Head.astro
Новый optional prop videoJsonLd?: object[].
Условный второй блок рядом с Article:
{postTitle && videoJsonLd?.length && (
  <script is:inline type="application/ld+json"
    set:html={JSON.stringify({ '@context': 'https://schema.org',
      '@graph': videoJsonLd })} />
)}
Article-блок и authorsJsonLd НЕ трогать.

## Не делать
- Не трогать remark-leaf-directives.mjs, MediaEmbed.astro, CSS, feed.ts.
- Не добавлять пакеты; только fetch из стандартной библиотеки.
- Не изобретать метаданные при отказе API (разметка не должна врать).

## Результат на экран
1. Полные содержимые: src/utils/video.ts (новый), диф-зоны content.config.ts,
   [slug].astro, Head.astro.
2. Комментарий + риски (время сборки из-за fetch, поведение при офлайне).

## Приёмка (Алиса, живая машина)
1. Пост test-videoobject.md (создаётся отдельно): frontmatter
   video_source: efiromaslichnaya-roza-rutube; в теле
   ::rutube{id="b3b915154715af61381fb9d7b139d8df" ratio="16/9"} и
   ::youtube{id="fRN6161Bsd8"}.
2. View-source страницы: ВТОРОЙ script ld+json с @graph из двух VideoObject;
   у rutube-записи name = «Дегустация напитка.» (или актуальный title API),
   uploadDate присутствует, embedUrl = .../play/embed/b3b9...;
   author.name = имя записи реестра.
3. Пост БЕЗ video_source: второго блока нет, Article не изменился (регресс).
4. Терминал pnpm dev без красных ошибок сборки; при обрыве сети — warn-строки
   'video-jsonld: ...', страница отдаётся без VideoObject.
5. astro check: 0 errors.

**Коммит для человека:**
feat(seo): VideoObject JSON-LD addon (video_source frontmatter + build-time metadata)
