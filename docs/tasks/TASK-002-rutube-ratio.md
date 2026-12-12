# TASK-002: необязательный атрибут ratio у директивы ::rutube

**Контекст:**
Блог «Розы Крыма» (Astro, тема Retypeset). TASK-001 добавил обработчик rutube
(коммит 83d74ed). Аудитория — дамы 45+, преимущественно моб-устройства;
шорты канала должны показываться в вертикальной рамке (решение A+, PROGRESS.md).

**Требования:**
- Node.js: 24.5.0 (проект некорректен на Node 22); сборку в песочнице НЕ запускать.
- Ничего вне файла задачи не менять; шаблон не переписывать — только аддон.
- Отдать: полное содержимое изменённого файла + комментарий + риски.

## 1. Прочитать

`src/plugins/remark-leaf-directives.mjs` — обработчик `rutube` в словаре
`embedHandlers` (появился в TASK-001). Сигнатура: handler(node),
атрибуты берутся из `node.attributes` (не деструктуризацией из узла!).

## 2. Сделать

Добавить поддержку необязательного атрибута `ratio`:

- Чтение: `node.attributes?.ratio`, по умолчанию `'16/9'`.
- Белый список (const уровня модуля): `'16/9'`, `'9/16'`, `'1/1'`, `'4/3'`.
- Значение вне списка: `console.warn(`::rutube: неизвестный ratio "<X>" — заменён на 16/9`)`
  и откат к `'16/9'`; блок ПРИ ЭТОМ создаётся (видео важнее идеальной рамки).
- Подстановка: `style="width:100%;aspect-ratio:${ratio};border:0"`.
- Валидацию id (32 hex, toLowerCase), warn'ы пустого/некорректного id
  и остальные обработчики не менять.
- Стиль файла: без точек с запятой, одинарные кавычки (как принято в TASK-001).

Скелет (спецификация, не слепое копирование):

```js
const RUTUBE_RATIOS = ['16/9', '9/16', '1/1', '4/3']

rutube: (node) => {
  const id = node.attributes?.id ?? ''
  if (!id) { /* warn, return undefined — как сейчас */ }
  if (!/^[0-9a-f]{32}$/i.test(id)) { /* warn, return undefined — как сейчас */ }
  let ratio = node.attributes?.ratio ?? '16/9'
  if (!RUTUBE_RATIOS.includes(ratio)) {
    console.warn(`::rutube: неизвестный ratio "${ratio}" — заменён на 16/9`)
    ratio = '16/9'
  }
  return `<figure><iframe src="https://rutube.ru/play/embed/${id.toLowerCase()}"
    style="width:100%;aspect-ratio:${ratio};border:0"
    allow="clipboard-write; autoplay"
    allowfullscreen loading="lazy"></iframe></figure>`
},
```

## 3. Не делать

- Не трогать `MediaEmbed.astro`, CSS, другие обработчики, иные файлы.
- Не добавлять пакеты и настройки.

## 4. Результат на экран

1. Полное содержимое `src/plugins/remark-leaf-directives.mjs`.
2. Комментарий: что изменено; риски.

## 5. Приёмка (Алиса на живой машине, пост test-rutube-ratio.md)

1. `ratio="9/16"` — вертикальная рамка, шорт играет; моб-эмуляция — занимает колонку.
2. Без ratio — рамка 16/9 (регресс умолчания).
3. `ratio="21/9"` — warn в терминале pnpm dev «неизвестный ratio…», рамка 16/9.
4. `ratio="1/1"` — квадратная рамка.
5. Пустой id при любом ratio — warn про id, блока нет.
6. `::youtube` работает как раньше (регресс).
7. Старт dev: astro check — 0 errors.

**Коммит для человека:**
`feat(theme): optional ratio attribute for ::rutube (9/16 for shorts; whitelist + warn fallback)`
