# TASK-001: Обработчик ::rutube в слое темы

**Контекст:**  
Блог «Розы Крыма» на Astro (тема Retypeset). Добавляем поддержку RuTube-видео.

**Требования:**  
- Node.js: 24.5.0 (проект некорректен на Node 22)
- Не создавать окружение, не тестировать локально
- Отдать код на экран для коммита человеком

**Что сделать:**

## 1. Прочитать файл

Открой `src/plugins/remark-leaf-directives.mjs` и найди словарь `embedHandlers` — там уже есть обработчик `youtube`.

## 2. Добавить обработчик `rutube`

Добавь в словарь `embedHandlers` новый обработчик `rutube` **рядом с `youtube`**:

```javascript
rutube: ({ id }) => {
  if (!id) {
    console.warn('::rutube: пустой id — блок не создан');
    return undefined;
  }
  if (!/^[0-9a-f]{32}$/i.test(id)) {
    console.warn(`::rutube: некорректный id "${id}" — блок не создан`);
    return undefined;
  }
  return `<figure><iframe src="https://rutube.ru/play/embed/${id.toLowerCase()}"
    style="width:100%;aspect-ratio:16/9;border:0"
    allow="clipboard-write; autoplay"
    allowfullscreen loading="lazy"></iframe></figure>`;
},
```

## 3. Пояснения

- **Валидация id**: ровно 32 hex-символа (0-9, a-f) — страховка от мусора
- **`id.toLowerCase()`**: RuTube использует lowercase в embed-URL
- **Адаптивность**: инлайн-стили `width:100%` + `aspect-ratio:16/9` — не трогаем CSS темы
- **`loading="lazy"`**: отложенная загрузка iframe
- **`MediaEmbed.astro` не трогаем**: он нужен только для `lite-youtube-embed`

## 4. Что НЕ делать

- Не изменять существующие обработчики
- Не добавлять новые файлы
- Не трогать `MediaEmbed.astro`
- Не менять CSS

## 5. Результат

Отдай на экран:
1. **Полное содержимое изменённого файла** `src/plugins/remark-leaf-directives.mjs`
2. **Комментарий**: что изменено, какие риски видишь

## 6. Критерии приёмки (для Алисы после коммита)

1. `::rutube{id="<32hex>"}` рендерится как iframe-плеер
2. Пустой/некорректный id → warn в консоли, блок не создан
3. Директива внутри фразы не рендерится плеером (норма)
4. Видео играет, полноэкранный режим работает

**Ссылка на документацию:**  
- `RUTUBE.md` — полный регламент
- `REGULATION-CONVERSION.md` — общий план преобразования

**Коммит-сообщение:**  
`feat(theme): add ::rutube leaf directive handler (iframe embed for RuTube videos)`

---

Готов к выполнению? Отдай результат на экран.
