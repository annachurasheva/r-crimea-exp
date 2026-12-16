# TASK-003R: VideoObject офлайн — одна библиотека, один резолвер (author.ts)

Контекст: PROGRESS.md решения 2026-12-13 (2)(3)(4); FORK-VIDEO-LINES.md (линия Б);
RUTUBE-SEO.md п. 4 отменён. Сети на рендере/сборке НЕТ вообще.
video.ts НЕ создаём: резолвер один — author.ts.
Кодер: код в песочнице, сборку НЕ запускать (Node не 24.5.0), отдать на экран.

## 1. Схема и типы (три точки всегда вместе)
content.config.ts:
- authorSchema.type: enum + 'видеоролик'
- authorSchema: callsign: z.string().optional(); upload_date: z.string().optional();
  description: z.string().optional(); hash: z.string().optional()
- posts schema: videoIds: z.array(z.string()).optional()
author.ts:
- AuthorData: union type + 'видеоролик'; callsign?, upload_date?, description?, hash?
шапка authors.yaml:
- в строку ТИПЫ добавить «видеоролик»
- правило 7: «видеоролик» НЕ допускается в authorIds; только в videoIds;
  генератор Article его туда не включает
- правило 8 (канон id роликов): id вида annachurasheva-{y|r|o|v}-{номер},
  буква = платформа (y youtube, r rutube, o ok, v vk); номер — сквозной
  порядковый (не переиспользуется даже после удаления записи);
  id после публикации не переименовывается. Позывной платформы живёт
  ТОЛЬКО в поле callsign, во frontmatter пишется id записи (как в authorIds).

## 2. author.ts: новый экспорт (resolveAuthors не трогать)
export async function resolveVideoObjects(videoIds?: string[], rawBody?: string,
  slug?: string): Promise<object[]>
Порядок работы:
1) soft-resolve каждого id из videoIds по реестру (переиспользовать существующую
   загрузку/флаттен); нет записи — warn 'video-jsonld: <id> не найден в реестре —
   пропуск', continue.
2) Конфликты: type !== 'видеоролик' — warn 'video-jsonld: <id> не видеоролик —
   пропуск', continue. В resolveAuthors записи типа 'видеоролик' молча исключаются
   из author/source (один warn на факт, не на каждый вызов).
3) Асимметрия пересечения (решение 4):
   - id из videoIds есть, а его callsign НЕ найден в теле -> warn
     'video-jsonld: videoIds <id> заявлен, директивы в теле нет — пропуск'.
   - директивы в теле есть, а videoIds их не покрывает -> НЕ спамить: ОДНА строка
     на пост: 'video-jsonld: пост <slug> содержит видеодирективы без videoIds —
     VideoObject не строился'. Дедуп по slug.
4) Сканировать rawBody регулярками директив:
   ::rutube{id="HEX32"} | ::youtube{id="ID11"} | ::ok{id="DIGITS"} | ::vk{oid="O" id="I"}
   (callsign vk в реестре хранится как "<oid>_<id>").
5) Платформа по формату callsign: 32 hex -> rutube; 11 символов -> youtube;
   ^-?\d+_\d+$ -> vk; ^\d+$ -> ok.
6) embedUrl/url:
   rutube: https://rutube.ru/play/embed/{cs} | https://rutube.ru/video/{cs}/
   youtube: https://www.youtube.com/embed/{cs} | https://www.youtube.com/watch?v={cs}
   ok: https://ok.ru/videoembed/{cs} | https://ok.ru/video/{cs}
   vk: https://vk.com/video_ext.php?oid=<oid>&id=<id>[&hash=<hash из record.hash, если задан>] | https://vkvideo.ru/video{cs}
7) VideoObject: {'@type':'VideoObject', name: record.name,
   description: record.description обрезанный до 500 симв. (если задан;
   пуст — поле опускается; note в разметку НЕ идёт),
   thumbnailUrl: record.image (если задан), uploadDate: record.upload_date
   (если задан), embedUrl, url, isFamilyFriendly: true}
   Опущенные поля — деградация, не враньё.
8) author/publisher: parent_organization резолвить СНАЧАЛА как id реестра,
   затем как имя; найдено — вложить {'@type': rec.schema_type||'Person', name,
   url, sameAs}; не найдено — warn + VideoObject без author/publisher.

## 3. [slug].astro и Head.astro
- [slug].astro: вызвать resolveVideoObjects(post.data.videoIds, post.body,
  post.id); результат передать в Head новым prop videoJsonLd (массив, умолч. []).
- Head.astro: Props += videoJsonLd?: object[]; условный ВТОРОЙ блок рядом
  с Article: {videoJsonLd.length > 0 && <script is:inline type="application/ld+json"
  set:html={JSON.stringify({'@context':'https://schema.org','@graph':videoJsonLd})} />}
- Article-блок и authorsJsonLd НЕ трогать.

## 4. Реестр: запись-образец (перед секцией ПРИМЕРЫ-ШАБЛОНЫ)
# --- Видеоролик: Дегустация напитка (RuTube, канал 25097173) ---
- id: annachurasheva-r-0001
  name: Дегустация напитка
  type: видеоролик
  credentials: ''
  access: публичный
  license_note: ''
  link: https://rutube.ru/video/b3b915154715af61381fb9d7b139d8df/
  note: 'служебная строка, в разметку не идёт'
  url: https://rutube.ru/video/b3b915154715af61381fb9d7b139d8df/
  sameAs: []
  image: https://pic.rtbcdn.ru/video/2026-06-07/16/aa/16aa66854cc22fa20dca0d6a7cc06699.jpg
  jobTitle: ''
  affiliation: ''
  schema_type: VideoObject
  legal_name: ''
  alternate_name: []
  founding_date: ''
  dissolution_date: ''
  successor: ''
  predecessor: []
  parent_organization: efiromaslichnaya-roza-rutube
  location: ''
  callsign: b3b915154715af61381fb9d7b139d8df
  upload_date: 2026-06-07
  description: 'публичное описание ролика — именно оно идёт в VideoObject'

## 5. Не делать
fetch любых видов; файл video.ts; новые пакеты; новые реестры (video.yaml
запрещён решением 3); не трогать remark-leaf-directives.mjs, MediaEmbed.astro,
CSS, feed.ts.

## 6. Приёмка (владелица: pnpm dev И pnpm build, код выхода 0)
Тест-пост (приложение ниже):
1. authorIds [kvasov-o-n, voenno-istoricheskiy-zhurnal] + videoIds
   [annachurasheva-r-0001] + директива в теле -> Article как раньше;
   второй блок @graph с одним VideoObject (name, uploadDate, thumbnailUrl,
   embedUrl rutube, author/publisher = канал; description из description-поля).
2. videoIds с id персоны -> warn, VideoObject из неё нет, остальные целы.
3. authorIds с id ролика -> warn, в author/source не попал.
4. Пост с директивой, но без videoIds -> ОДНА строка warn на пост, VideoObject нет.
5. Пост без videoIds и без директив -> второго блока нет, Article без изменений.
6. Network tab dev-сервера: запросов к rutube/youtube/ok/vk при рендере НЕТ.
7. astro check: 0 ошибок.

## Приложение: тест-пост для владелицы (после коммита кода)
---
title: "Тест: VideoObject офлайн (иерархия слотов)"
published: 2026-12-13
tags:
  - тест
draft: false
lang: 'ru'
authorIds:
  - kvasov-o-n
  - voenno-istoricheskiy-zhurnal
videoIds:
  - annachurasheva-r-0001
---

# Тест иерархии

::rutube{id="b3b915154715af61381fb9d7b139d8df" ratio="16/9"}

Ожидается: Article author=Квасов, sourceOrganization=ВИЖ;
второй блок @graph: VideoObject с author/publisher = канал RuTube.

## Коммит для человека
feat(seo): offline VideoObject via single registry resolver (videoIds hierarchy)
