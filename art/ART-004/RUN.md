# ART-004 · Автономный запуск

Откройте `H/dev/index.html` из каталога `art`. В `H/dev/editor.html` мастерская открывается сразу. Сторонние сервисы, ключи и сеть не нужны.

## Пересборка

Выполните из каталога `art` в распакованном архиве или в ветке эксперимента. Первая команда собирает обе автономные страницы. Вторая собирает атлас из двенадцати сохранённых кадров.

```sh
python3 H/tools/bundle.py
python3 ART-004/assemble.py
cd H
python3 tests/bundle.py
node --test
```

## Дополнительные проверки Canvas

Использованы Node 24, @napi-rs/canvas 0.1.100 и DejaVu Sans Mono. Эти зависимости нужны только для программной отрисовки. Из каталога `art` запустите следующие команды в оболочке Bash.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100
mkdir -p shots
node plates.cjs H mill4.js
node plates.cjs H verify4.js
node plates.cjs H smoke4.js
node plates.cjs H plates4.js
node plates.cjs H frames4.js
```

Результат отрисовки попадает в `shots/`. Эталонные файлы в `ART-004/frames` сохраняются отдельно. Чтобы обновить атлас после изменения исходников, скопируйте выбранные `H-<номер>-<стадия>.webp` в `ART-004/frames/` без префикса `H-` и запустите `python3 ART-004/assemble.py`. Новая сумма SHA-256 попадёт в `assets.json`.

Проверка с предыдущей версией выполняется в полной ветке, где есть каталог F. Компактный архив содержит только ART-004 и нужные ей инструменты.

```sh
node plates.cjs F early4.js
node plates.cjs H early4.js
for i in {0..8}; do cmp "shots/F-early$i.webp" "shots/H-early$i.webp" || exit 1; done
```

## Изменённые модули

- `H/src/world/civilizations.js` — геометрия, временные уровни участков, маршруты и события фонаря.
- `influences.js` — ранние темы, кэш по стадии и отдельное представление рецепта.
- `houses.js` — проекция, дым, свет и видимая часть поднятого дома.
- `actors.js` и `renderer.js` — проход жителей и отрисовка сцены с глубиной.
- `crossing.js`, `crossing.css` и `H/index.html` — выбор города, смена стадий и сравнение.

Для отката к предыдущей версии откройте `art/F/dev/index.html` в полной ветке либо [исходный коммит ART-003](https://github.com/ewokken/glyph-engine/tree/637a9fb1a312894b2d7340037f54899e71d439f7).
