# ART-006 · Локальный запуск

Распакуйте архив. Откройте в настольном браузере `art/K/dev/index.html`. Нажмите «Бездна», выберите 65%, затем 100%. Кнопка «К базе» временно снимает влияние. «Вся крепость» в меню мест возвращает общий план. Мастерская доступна через «Изменить дом» и отдельный вход `art/K/dev/editor.html`.

## Сборка

Из каталога `art` выполните команды ниже. Сборка использует Python 3 со стандартной библиотекой. Автономным страницам сервер и установка зависимостей не нужны.

```sh
python3 K/tools/bundle.py
python3 ART-006/assemble.py
python3 ART-006/qa.py
cd K
python3 tests/bundle.py
node --test
```

Первая команда перезаписывает две сборки K. Вторая собирает атлас ART-006-Compare.html из 16 локальных изображений и обновляет assets.json. В полной копии репозитория проверить контрольные суммы всех атласов можно командой `python3 art/restore.py` из корня.

Третья команда создаёт тестовые страницы в каталоге art. Поочерёдно откройте qa-006.html и qa-006-714.html в Chrome и дождитесь PASS. В тесте JSON передаётся через File в памяти. При открытии другой вкладки браузер может приостановить тест. В обычных сборках этих сценариев нет.

## Отдельная проверка Canvas

Из каталога art последовательно запустите команды ниже. Стенд использует Node.js 24, DejaVu Sans Mono и @napi-rs/canvas. Команды для J требуют полного репозитория. Архив поставки содержит только K и готовые парные кадры.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100
mkdir -p shots
node plates.cjs K ART-006/studio.js
node bundle.cjs K ART-006/studio.js
node plates.cjs K ART-006/mill.js
node plates.cjs K ART-006/verify.js
node plates.cjs K ART-006/early.js
node plates.cjs K ART-006/atlas.js
node plates.cjs J ART-006/early.js
node plates.cjs J ART-006/atlas.js
```

Сравните в shots пары J и K с одинаковыми суффиксами base-0, base-1, back-0, back-1 и 1-30 … 7-30. В 8-30 изменён проезд. Для нового атласа замените в ART-006/frames файлы J-N.webp и K-N.webp соответствующими снимками J-city-N.webp и K-city-N.webp и снова запустите assemble.py. Генератор кадров не перезаписывает эталоны автоматически.
