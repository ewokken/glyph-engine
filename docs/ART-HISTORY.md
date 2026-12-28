# GLYPH ENGINE · Контрольные версии ART

Первые три архивных коммита фиксируют завершённые опыты. Даты коммитов относятся к архивированию. История промежуточных правок не воссоздавалась. Исходная версия — [The Crossing 0.4.1 и ASCII Object Studio 0.0.14](https://github.com/ewokken/glyph-engine/commit/c53cff74d724ce61f1d4adbd3c5b9b4fe96ed600).

| Ветка | Происхождение и состав | Запуск из корня копии |
| --- | --- | --- |
| [ART-001](https://github.com/ewokken/glyph-engine/tree/art-001-style-exploration) · [9bee33da](https://github.com/ewokken/glyph-engine/commit/9bee33daceb08986af0a88512ad91cb83c43b339) | [Поиск стиля](ART-001.md). Две копии одной основы 0.4.1, 39 кадров и интерактивное сравнение | `art/A/dev/index.html` и `art/B/dev/index.html` |
| [ART-002](https://github.com/ewokken/glyph-engine/tree/art-002-digital-engraving) · [b7ca6b45](https://github.com/ewokken/glyph-engine/commit/b7ca6b453fe515ae346147d8050324ab86fce34f) | [Цифровая гравюра](ART-002.md). D развивает вариант B. Сохранились контрольная 0.4.1, обе точные сборки A и B в сравнении, 46 кадров и примеры JSON | `art/D/dev/index.html` |
| [ART-003](https://github.com/ewokken/glyph-engine/tree/art-003-world-influences) | [Влияние мира](ART-003.md). F продолжает D. Контрольные файлы D в двух архивах совпадают. Атлас содержит 54 кадра базы и восьми направлений | `art/F/dev/index.html` |
| [ART-004](https://github.com/ewokken/glyph-engine/tree/art-004-civilizations) · [06324e17](https://github.com/ewokken/glyph-engine/commit/06324e17d327dc5599dcd227cee4ce33629f3ec2) | [Четыре судьбы](ART-004.md). H от ART-003. Перестройка четырёх городов, 12 кадров | `art/H/dev/index.html` |
| [ART-005](https://github.com/ewokken/glyph-engine/tree/art-005-civilizations-ii) · [коммиты](https://github.com/ewokken/glyph-engine/commits/art-005-civilizations-ii) | [Восемь судеб](ART-005.md). J от 06324e17. Восемь направлений, 24 кадра, проверка карты 7320 и квартала 714 | `art/J/dev/index.html` · [Запуск](../art/ART-005/RUN.md) |
| [ART-006](https://github.com/ewokken/glyph-engine/tree/art-006-whole-city) · [коммиты](https://github.com/ewokken/glyph-engine/commits/art-006-whole-city) | [Вся крепость](ART-006.md). K от [4f294c5](https://github.com/ewokken/glyph-engine/commit/4f294c5c6facafe9de3406c58fdeb78d098c8ea1). Восемь городов, четыре зоны, 16 парных кадров, проверка узнаваемости | `art/K/dev/index.html` · [Запуск](../art/ART-006/RUN.md) |
| [ART-007](https://github.com/ewokken/glyph-engine/tree/art-007-agriculture-and-plague) · [коммиты](https://github.com/ewokken/glyph-engine/commits/art-007-agriculture-and-plague) | [Хозяйства и Мор](ART-007.md). L от [3f1d927](https://github.com/ewokken/glyph-engine/commit/3f1d9273a9f65fa43d4356930d8339b6d8cb39c1). Восемь хозяйств, 64 циклических маршрута на двух стадиях, карантин и симбиоз, атлас из 12 кадров | `art/L/dev/index.html` · [Запуск](../art/ART-007/RUN.md) |
| [ART-008](https://github.com/ewokken/glyph-engine/tree/art-008-faces-of-the-abyss) · [коммиты](https://github.com/ewokken/glyph-engine/commits/art-008-faces-of-the-abyss) | [Лики Бездны](ART-008.md). M от [9a23b0e](https://github.com/ewokken/glyph-engine/commit/9a23b0e5b58d4a3f5c3341819375bdb763444199). Три лика, контроль ART-007, B × Прилив, атлас из 30 кадров и сверка 76 контрольных кадров | `art/M/dev/index.html` · [Запуск](../art/ART-008/RUN.md) |

## Как получить работающую копию

1. Выберите ветку по ссылке. Для неизменяемой ссылки откройте нужный коммит и нажмите **Browse files**. Скачайте снимок через **Code → Download ZIP** и распакуйте. В восьмом снимке доступны все восемь опытов.
2. Откройте страницу из таблицы в настольном браузере. В той же папке лежит автономный редактор. Для ART-003 выберите направление, перейдите к мосту и зажгите фонарь.
3. Для сравнений из корня копии выполните `python3 art/restore.py`. Скрипт использует локальные шаблоны, кадры и сборки. Он сверяет SHA-256 каждого результата с исходным HTML. Откройте `art/ART-001.html`, `art/ART-002-Compare.html` либо соответствующий `art/ART-00N-Compare.html` для опытов 3–8.
4. Для редактирования откройте `src/` внутри нужного варианта. [Сборка и тесты](../art/README.md) выполняются отдельно для A, B, D, F, H, J, K, L и M. В корне сохранён код исходной версии. Дополнительные сценарии находятся в `art/`. Для сравнения с историческим результатом используйте чистую копию.
5. Если нужно вернуться к прежнему состоянию, распакуйте тот же коммит в новый каталог. Сохраните локальные изменения отдельно.

## Правило следующих экспериментов

Создавать отдельную ветку от проверенного коммита. Указывать исходную версию, изменения, результат и ограничения. Проверять восстановление, сборку, тесты и основной сценарий в браузере. В отчёте оставлять ссылку на коммит. Обновление основной разработки и публикация сайта требуют отдельного разрешения.
