Готово — правки внесены и закоммичены (`c1e0dc4`).

## Что изменено

**1. `src/content.config.ts`**

- Удалены `unitSchema`, `cemeterySchema` и коллекции `units`, `cemeteries`.
- Добавлены `locationSchema` и `guardianSchema` строго по полям данных (записка, п. 4); даты — через `isoDate()`, `guardian_ids`/`base_location_id` — optional.
- Коллекции `locations` (glob `locations.yaml`) и `guardians` (glob `guardians.yaml`).
- В схему `posts` добавлены `locationIds` и `guardianIds` (`z.array(z.string()).optional()`).
- Экспорт: `{ posts, about, authors, locations, guardians }`.

**2. `src/utils/registry.ts`** (новый)

- Типы `LocationData` / `GuardianData`, soft resolve (`resolveLocations`, `resolveGuardians`, `resolveLocationById`) — битый id = `console.warn` \+ пропуск.
- Обратный просмотр `getGuardedLocations(guardianId)` по `guardian_ids`.
- Построители JSON-LD: `buildLocationJsonLd` (Place, `geo` только при непустых `coordinates`), `buildGuardianJsonLd` (по `schema_type`, вложенный Place базы).

**3. `src/i18n/path.ts`**

- Добавлены `getLocationPath(id, lang)` и `getGuardianPath(id, lang)` по образцу `getPostPath`.

**4. `src/components/PostMentions.astro`** (новый)

- Блок чипов-ссылок на якорные страницы по `locationIds`/`guardianIds`. Только ссылки, JSON-LD нет.

**5. `src/pages/[...lang]/posts/[slug].astro`**

- Резолв `locationIds`/`guardianIds` и рендер `<PostMentions/>` после `<Content/>`. JSON-LD упоминаний в пост не добавляется; `Article`-разметка не тронута.

**6. `src/pages/[...lang]/locations/[id].astro`** (новый)

- Карточка \+ **один** `ld+json` `Place` (name, description: note, address: location, geo при координатах, image, sameAs, url). Видимый список хранителей (прямые `guardian_ids`).
- `postTitle` в `Layout` намеренно не передаётся — иначе `Head.astro` добавил бы второй (Article) `ld+json`.

**7. `src/pages/[...lang]/guardians/[id].astro`** (новый)

- Карточка \+ **один** `ld+json` по `schema_type`; вложенный `Place` базы при резолве `base_location_id`. Видимый список опекаемых локаций (обратный просмотр).

## Риски

- **`geo`**: формат `coordinates` в записке не задан; реализован парсинг `"lat, lon"` → `GeoCoordinates`, иначе `geo` опускается. В данных `coordinates: ''` — поведение не проявляется.
- **Заголовок якорных страниц**: без `postTitle` `<title>` берётся из сайта (компромисс ради единственного `ld+json`).
- Сборку (`astro check` / `pnpm build`) не запускал — по регламенту TASK-007 песочница Node не 24.5.0. Приёмку (раздел 4) выполняет владелица локально.