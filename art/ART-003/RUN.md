# GLYPH ENGINE · ART-003

Открой F/dev/index.html в настольном браузере. F/dev/editor.html запускает мастерскую. D содержит контрольную ART-002 для воспроизведения замеров. Эти каталоги независимы от GitHub. Эксперимент не требует сети.

## Сборка

В каталоге F выполни команды

```sh
python3 tools/bundle.py
node --test
python3 tests/bundle.py
python3 tools/benchmark.py ../D
```

Последняя команда создаст локальные страницы тестирования в F/dist. Открой F/dist/index.html. Benchmark 002 и 003 выполняют сравнение версий. Camera измеряет видимую камеру и пустой цикл. Canvas использует отдельный буфер. Смотри результаты в верхнем левом углу. При тесте держи вкладку активной. 0 обозначает базу, 4 — Некрополь, 8 — Караван.

## Воспроизведение программных проверок

По желанию установи @napi-rs/canvas версии 0.1.100 для Node 24, затем запусти из корня архива. Для совпадения гарнитуры нужен DejaVu Sans Mono. Сцену и редактор можно использовать без этих зависимостей.

```sh
mkdir -p frames shots
node run.cjs F mill3.js
node perf.cjs F verify3.js
node district.cjs F verify3.js 714
node bundle.cjs F regress3.js
node perf.cjs D same3.js
node perf.cjs F same3.js
node perf.cjs D warm3.js
node perf.cjs F warm3.js
node plates.cjs F plates3.js
python3 gallery3.py
```

Автономный атлас собирается из 54 кадров в shots, шаблона gallery3.tpl, подписей notes3.json и ссылок refs3.json. Оригинальные журналы замеров в logs. В отчёте приведены параметры испытаний. Логи Node не являются замерами видимого FPS.

## Навигация в коде

- F/src/world/influences.js хранит правила, временные представления рецептов, слой рельефа и действие фонаря.
- F/src/world/houses.js управляет глубиной и видимыми участками домов.
- F/src/world/landscape.js содержит исходную карту и символьную гравировку.
- F/src/world/renderer.js и transfer.js собирают кадр и проверяют передачу данных.
- F/src/studio/objects.js определяет детали силуэта. geometry.js проверяет видимые грани. main.js отвечает за мастерскую.
- F/src/world/crossing.js связывает камеру, время, интерфейс, применение и отмену.
