#!/usr/bin/env bash
set -euo pipefail

# Скрипт автоматического создания меток, спринтов (Milestones), элементов бэклога и дефектов в GitHub.
# Требования: установленный и авторизованный GitHub CLI (`gh auth login`), запуск из корня клонированного репозитория.

echo "1. Создаём метки (Labels)..."
gh label create "epic" --color "5319e7" --description "Крупная функциональная область" --force
gh label create "user-story" --color "0e8a16" --description "Элемент бэклога (User Story)" --force
gh label create "bug" --color "d73a4a" --description "Дефект из чек-листа тестирования" --force
gh label create "severity: major" --color "b60205" --description "Серьёзный дефект" --force
gh label create "severity: minor" --color "fbca04" --description "Незначительный дефект" --force
gh label create "done" --color "1d76db" --description "Выполнено в релизе" --force

echo "2. Создаём 2-недельные спринты (Milestones)..."
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)

gh api -X POST "repos/${REPO}/milestones" \
  -f title="Спринт 1 (v0.5.0-alpha)" \
  -f state="closed" \
  -f description="Сроки: 01.12.2026–14.12.2026 (2 недели). Цель: профили семьи, онбординг, ядро светофорной оценки (27 SP)." \
  -f due_on="2026-12-14T23:59:59Z" >/dev/null || true

gh api -X POST "repos/${REPO}/milestones" \
  -f title="Спринт 2 (v0.8.0-beta)" \
  -f state="closed" \
  -f description="Сроки: 15.12.2026–28.12.2026 (2 недели). Цель: сканер, поиск EAN-13, разбор Е-добавок, сравнение, история и избранное (31 SP)." \
  -f due_on="2026-12-28T23:59:59Z" >/dev/null || true

gh api -X POST "repos/${REPO}/milestones" \
  -f title="Спринт 3 (v1.0.0)" \
  -f state="open" \
  -f description="Сроки: 29.12.2026–11.01.2027 (2 недели). Цель: модерация, Firebase Auth + Firestore, QA и релиз v1.0.0 (23 SP)." \
  -f due_on="2027-01-11T23:59:59Z" >/dev/null || true

echo "3. Создаём элементы бэклога (User Stories)..."
gh issue create --title "[US-01] Приветственный экран и выбор режима (3 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 1 (v0.5.0-alpha)" \
  --body "Epic: EP-01. Приоритет: Must. Задачи: верстка hero-секции, окно 152-ФЗ, выбор режима входа."

gh issue create --title "[US-02] Настройка аллергенов и пищевых правил (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 1 (v0.5.0-alpha)" \
  --body "Epic: EP-01. Приоритет: Must. Задачи: выбор 6 базовых аллергенов, добавление своего аллергена, переключатели правил."

gh issue create --title "[US-03] Персонализация профиля и режим покупок (3 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 1 (v0.5.0-alpha)" \
  --body "Epic: EP-01. Приоритет: Must. Задачи: ввод имени, инициалы, режим семьи/для себя, согласие 152-ФЗ."

gh issue create --title "[US-04] Детский профиль и семейное переключение (8 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 1 (v0.5.0-alpha)" \
  --body "Epic: EP-01. Приоритет: Must. Задачи: возрастные группы, строгие детские нормы, переключатель профилей."

gh issue create --title "[US-08] Движок светофорной оценки состава (8 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 1 (v0.5.0-alpha)" \
  --body "Epic: EP-03. Приоритет: Must. Задачи: алгоритм Красный/Жёлтый/Зелёный в evaluateProductSafety и каталог товаров."

gh issue create --title "[US-05] Видоискатель сканера и WebRTC-камера (8 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-02. Приоритет: Must. Задачи: видоискатель, getUserMedia, быстрые образцы EAN-13."

gh issue create --title "[US-06] Ручной ввод EAN-13 и поиск по названию (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-02. Приоритет: Must. Задачи: цифровая клавиатура, фильтр по названию/марке, предпросмотр."

gh issue create --title "[US-07] Обработка ненайденного штрихкода (3 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-02. Приоритет: Should. Задачи: экран NotFoundScreen, копирование кода, переход к жалобе."

gh issue create --title "[US-09] Разбор ингредиентов, Е-добавок и КБЖУ (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-03. Приоритет: Must. Задачи: подсветка токенов состава, карточки Е-кодов, шкала КБЖУ."

gh issue create --title "[US-10] Сравнение товаров бок о бок (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-03. Приоритет: Should. Задачи: экран ComparisonScreen, модальный выбор аналога."

gh issue create --title "[US-11] История сканирований и Избранное (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 2 (v0.8.0-beta)" \
  --body "Epic: EP-04. Приоритет: Must. Задачи: фильтры истории, экспорт .txt, очистка, избранное по категориям."

gh issue create --title "[US-12] Форма сообщения об ошибке на модерацию (5 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 3 (v1.0.0)" \
  --body "Epic: EP-04. Приоритет: Should. Задачи: ReportErrorScreen, выбор причины, комментарий до 300 симв., превью фото."

gh issue create --title "[US-13] Облачная синхронизация Firebase Auth и Firestore (13 SP)" \
  --label "user-story,epic,done" --milestone "Спринт 3 (v1.0.0)" \
  --body "Epic: EP-04. Приоритет: Must. Задачи: firebase-blueprint.json, firestore.rules, Google Sign-In, firestoreSync.ts, ErrorBoundary."

echo "4. Заводим дефекты из Лабораторной работы №8..."
gh issue create --title "[Bug] Кнопки фонарика и микрофона на экране сканера не управляют аппаратными функциями" \
  --label "bug,severity: minor" --milestone "Спринт 3 (v1.0.0)" \
  --body "Файл: src/components/ScannerScreen.tsx. Кнопка фонарика меняет только UI-состояние без applyConstraints({ torch: true }), а кнопка микрофона не запускает SpeechRecognition."

gh issue create --title "[Bug] Отсутствует автоматическое распознавание EAN-13 из видеопотока камеры" \
  --label "bug,severity: major" --milestone "Спринт 3 (v1.0.0)" \
  --body "Файл: src/components/ScannerScreen.tsx. При активной WebRTC-камере кадры не декодируются через BarcodeDetector или ZXing."

gh issue create --title "[Bug] Короткие пользовательские аллергены (<= 2 символов) игнорируются при анализе состава" \
  --label "bug,severity: major" --milestone "Спринт 3 (v1.0.0)" \
  --body "Файл: src/data/products.ts (строка 366). Условие allergenId.length > 2 пропускает короткие значения и не учитывает словоформы."

gh issue create --title "[Bug] Форма сообщения об ошибке позволяет отправку без прикрепления обязательного фото" \
  --label "bug,severity: minor" --milestone "Спринт 3 (v1.0.0)" \
  --body "Файл: src/components/ReportErrorScreen.tsx. Метка 'Обязательно' не блокирует отправку формы при отсутствии файла."

gh issue create --title "[Bug] Статическая подпись времени 'Только что' в истории сканирований" \
  --label "bug,severity: minor" --milestone "Спринт 3 (v1.0.0)" \
  --body "Файл: src/App.tsx. В ScanHistoryItem записывается строка 'Только что' вместо динамического расчёта даты по timestamp."

echo "Готово! Спринты, бэклог и дефекты созданы в GitHub."
