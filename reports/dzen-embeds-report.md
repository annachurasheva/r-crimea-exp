# Отчёт: директива `::dzen` — встраивание видео Дзена

> Дата: 2026-12-31
> Автор изменений: Tetyana S. / SourceCraft
> Задача: встраивание видео Дзена (примеры embed-кодов — issue #11)
> Статус: выполнено (файлы изменены, не закоммичено). Приёмка на живой машине — на стороне владелицы.

---

## 1. Сводка изменений

| # | Файл | Действие | Что |
|---|------|----------|-----|
| 1 | `src/plugins/remark-leaf-directives.mjs` | изменён | Новый обработчик `dzen` (embed-плеер, `autoplay=0`) |
| 2 | `docs/DZEN.md` | создан | Контракт директивы |
| 3 | `src/content/posts/test-dzen-embeds.md` | создан | Тест-пост (4 видео + ошибки + ratio) |

Репозиторий: `mem-2026/r-crimea-exp`. Ветка: `clean-gitverse-astro7`.

---

## 2. `src/plugins/remark-leaf-directives.mjs` — обработчик `dzen`

### Что сделано
- Добавлен обработчик `dzen` в словарь `embedHandlers` (после `vk`).
- Чтение обязательного `id` (`node.attributes?.id ?? ''`).
- Пустое значение → warn `::dzen: пустой id — блок не создан`, блок не рендерится.
- Проверка `id` по маске `^[A-Za-z0-9_-]{6,64}$`; не прошло → warn, блок не рендерится.
- `ratio` через общий хелпер `resolveRatio(node, 'dzen')` (умолчание 16/9).
- Авто-плей выключен: `autoplay=0`; в `allow` параметр `autoplay` отсутствует.

### Дифф (фрагмент)
```diff
+  // Dzen (dzen.ru)
+  dzen: (node) => {
+    const id = node.attributes?.id ?? ''
+    if (!id) {
+      console.warn('::dzen: пустой id — блок не создан')
+      return undefined
+    }
+    if (!/^[A-Za-z0-9_-]{6,64}$/.test(id)) {
+      console.warn(`::dzen: некорректный id "${id}" — блок не создан`)
+      return undefined
+    }
+    const ratio = resolveRatio(node, 'dzen')
+    return `<figure><iframe src="https://dzen.ru/embed/${id}?from_block=partner&amp;from=zen&amp;mute=0&amp;autoplay=0&amp;tv=0"
+      style="width:100%;aspect-ratio:${ratio};border:0"
+      allow="fullscreen; accelerometer; gyroscope; picture-in-picture; encrypted-media"
+      allowfullscreen loading="lazy"></iframe></figure>`
+  },
```

### Границы
- Обработчики `ok` / `rutube` / `vk` / `youtube` и прочие не тронуты.
- `resolveRatio` не тронут.
- Пакетов и `fetch` нет; сеть на сборке не используется.

---

## 3. `docs/DZEN.md` — контракт директивы

Зафиксированы: сигнатура `::dzen{id="TOKEN" ratio="16/9"}`; embed-адрес
`dzen.ru/embed/{id}?…&autoplay=0…`; правило «токен из кода Встроить ≠ hex из
ссылки»; ratio-белый список; авто-плей выключен; поведение при ошибках.

---

## 4. `src/content/posts/test-dzen-embeds.md` — тест-пост

Кейсы:
- горизонталь — `om0b1bEUIAAA`, 16/9;
- вертикаль — `om1uS2KkKAAA`, 9/16;
- шортс — `om1soT1QIAAA`, 9/16;
- вертикаль — `om1tHbUUIAAA`, 9/16;
- ошибки — пустой `id`, `id="abc"`;
- неизвестный `ratio="21/9"` → откат на 16/9.

---

## 5. Проверка

- ✅ Правки внесены во все три файла.
- ⚠️ Сборка в песочнице не выполнялась; CI запускается отдельно (workflow `build-retypeset`).

### Приёмка (владелица, живая машина)
1. `pnpm dev` — все четыре ролика открываются плеером, авто-плей НЕ включается.
2. `id="abc"` / пустой `id` → warn, блок не рендерится, страница жива.
3. `ratio="21/9"` → warn, блок создаётся с 16/9.
4. `pnpm build` — код выхода 0; `astro check` — 0 ошибок; запросов к Дзену на сборке нет.

---

## 6. Коммит

```
feat(embeds): ::dzen directive handler (autoplay off); docs DZEN; test post
```
