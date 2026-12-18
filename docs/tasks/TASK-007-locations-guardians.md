# TASK-007: реестры locations/guardians вместо units/cemeteries + якорные страницы

**Контекст:**
Блог на Astro 6 (тема Retypeset), принцип неинвазивности. Реестры розовых
локаций и хранителей заменяют мемориальные units/cemeteries (данные удалены,
файлы src/data/locations.yaml и src/data/guardians.yaml уже в репо).
Регламент: docs/NOTE-ROSES-REGISTRIES.md (черновик записки), общий канон —
docs/REGISTRIES-GUIDE-V2.md. Сборку в песочнице НЕ запускать (Node не 24.5.0).

## 1. Прочитать
- src/content.config.ts (unitSchema/cemeterySchema и коллекции units/cemeteries)
- весь src/ поиском строк: units, cemeteries, unitIds, cemeteryIds
  (компоненты карточек, страницы постов, утилиты)
- src/layouts/Head.astro (образец условного JSON-LD-блока)
- src/utils/author.ts (образец soft resolve)
- src/data/locations.yaml, src/data/guardians.yaml (фактические поля записей)

## 2. Сделать
### 2.1 content.config.ts
- Убрать unitSchema, cemeterySchema, коллекции units и cemeteries.
- Добавить locationSchema и guardianSchema строго по полям файлов данных
  (см. записку, п. 4); даты через существующий helper isoDate();
  guardian_ids и base_location_id — z.array/z.string optional.
- Коллекции: locations (glob locations.yaml), guardians (glob guardians.yaml).
- В схему posts добавить locationIds и guardianIds: z.array(z.string()).optional()
  (soft resolve, как authorIds).

### 2.2 Зачистка старых ссылок
- Все места рендера units/cemeteries в постах и компонентах заменить на
  блок упоминаний-ссылок по locationIds/guardianIds: имя записи + ссылка
  на якорную страницу; отсутствующий id — warn + пропуск.
- JSON-LD локаций/хранителей в постах НЕ добавлять НИКОГДА.

### 2.3 Якорные страницы (новые маршруты по образцу posts)
- src/pages/[...lang]/locations/[id].astro: карточка локации + ОДИН script
  ld+json {'@type':'Place', name, description: note, address: location,
  geo (только если coordinates непусты), image, sameAs, url}.
- src/pages/[...lang]/guardians/[id].astro: карточка хранителя + ОДИН script
  ld+json по schema_type записи (Person/Organization/CollegeOrUniversity):
  name, description: note, address: location, email, telephone, image, sameAs,
  url; если base_location_id резолвится — вложить {'@type':'Place', name, url}
  как location; иных сущностей в разметке нет.
- На обеих страницах видимые перекрёстные ссылки: у локации список хранителей
  (прямые guardian_ids), у хранителя список опекаемых локаций (обратный просмотр).

### 2.4 Ограничения
- Никаких сетевых запросов при сборке; никаких новых пакетов.
- Article/VideoObject-разметку постов не трогать.

## 3. Вернуть на экран
1. Полные содержимые изменённых файлов (content.config.ts, затронутые
   компоненты/страницы, новые маршруты) или диф с номерами строк.
2. Комментарий: что изменено; риски.

## 4. Приёмка (владелица, локаль: pnpm dev И pnpm build, код выхода 0)
1. astro check: 0 errors.
2. /locations/loc-rkb-pravaya-storona/: view-source — один ld+json Place,
   внутри только собственные поля локации; видна ссылка на хранителя.
3. /guardians/grd-hram-sluzhki/: один ld+json Organization + вложенный Place
   базы; виден список опекаемых локаций (парк, храм).
4. Пост с locationIds/guardianIds: чипы-ссылки видны; в view-source поста
   НЕТ ld+json Place/Organization хранителей/локаций.
5. Старые посты без новых полей: рендер и разметка без изменений (регресс).
6. Опечатка в guardian_ids (тест вручную): warn в терминале, страница жива.

**Коммит для человека:**
feat(registries): units/cemeteries -> guardians/locations; anchor pages with
per-marker JSON-LD; posts render mention-links only
