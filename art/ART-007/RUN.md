# ART-007 · Запуск и проверка

Откройте `art/L/dev/index.html` в настольном браузере. Для мастерской отдельно есть `art/L/dev/editor.html`. Сервер и установка пакетов для просмотра не нужны. В меню мест выберите «Оба хозяйства», затем «Прилив» и 100%. Переключите Сеть и Пущу при той же камере. Для Мора вернитесь к общему плану и пройдите 30 → 65 → 100. «К базе» временно снимает влияние.

## Сборка

Выполните из каталога `art`. Нужны Python 3 и Node.js 24.

```sh
python3 L/tools/bundle.py
python3 ART-007/assemble.py
python3 ART-007/qa.py
(cd L && node --test && python3 tests/bundle.py)
```

Первая команда перезаписывает два автономных HTML в L/dev. Вторая создаёт ART-007-Compare.html из 12 локальных WebP и обновляет assets.json. В чистой копии также можно выполнить `python3 restore.py` для сверки контрольных сумм. Третья команда создаёт страницы qa-007.html и qa-007-714.html. По очереди откройте их в Chrome, оставьте вкладку активной до PASS. Для JSON тест передаёт объект File в памяти. Сценарий проверки в игровой HTML не включён.

## Контрольные кадры и маршруты

Для прогона без браузера нужен Canvas. Команды для Bash из каталога `art` приведены ниже.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100
mkdir -p shots
node plates.cjs L ART-007/verify.js
node plates.cjs L ART-007/mill.js
node plates.cjs L ART-007/studio.js
node bundle.cjs L ART-007/studio.js
node plates.cjs L ART-007/perf.js
node plates.cjs L ART-007/early.js
node plates.cjs L ART-007/farms.js
node plates.cjs L ART-007/plague.js
```

Для сравнения с родителем в полной копии выполните `node plates.cjs K ART-007/early.js`. Сравните в shots пары K и L с суффиксами base-0, base-1, back-0, back-1 и 1-30 … 8-30. В компактном архиве из K включён только эталонный кадр Мора под именем K-6.webp.

Скрипт farms.js снимает неподвижные участки и подвижный слой дворов в отдельном процессе. В нём рельеф фильтруется после построения. Не подключайте этот сценарий к игровой странице. Для обновления атласа скопируйте новые L-farm*.webp и L-plague*.webp из shots в ART-007/frames и повторите сборку атласа. Для точного сравнения используйте один шрифт и версию Canvas.
