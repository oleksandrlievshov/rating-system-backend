# 🎮 Rating System Backend (NestJS + Prisma + PostgreSQL)

Бекенд-проєкт на **NestJS** для системи рейтингів гравців, матчів і турнірів.  
Реалізовано облік гравців, запис матчів, перерахунок рейтингу за **ELO**, історію змін та лідерборди.

---
Встановлення та запуск
1. Клонувати репозиторій
git clone https://github.com/oleksandrlievshov/rating-system-backend.git
cd rating-system-backend
2. Встановити залежності
npm install
3. Створити файл .env
DATABASE_URL="postgresql://postgres:password@localhost:5432/rating_system?schema=public"
4. Згенерувати Prisma
npx prisma generate
5. Запустити міграцію
npx prisma migrate dev --name init
6. Запустити сервер у dev-режимі
npm run start:dev

Готово. Сервер буде доступний за адресою: http://localhost:3000
---

## Основний функціонал

### Гравці
- Створення гравця
- Перегляд списку гравців
- Деталі одного гравця
- Редагування та видалення
- Рейтинг за алгоритмом **ELO** (старт — 1200)

### Турніри
- Створення турніру
- Перегляд турнірів

### Матчі
- Запис матчу між двома гравцями
- Автоматичне визначення переможця
- Перерахунок рейтингу (ELO)
- Збереження історії рейтингу в `RatingHistory`

### Лідерборди
- Глобальний рейтинг
- Рейтинг в рамках конкретного турніру

---

## Технології

- **Node.js** — середовище виконання  
- **NestJS** — бекенд фреймворк  
- **TypeScript** — основна мова проєкту  
- **Prisma ORM** — доступ до БД  
- **PostgreSQL** — база даних  
- **class-validator** — валідація DTO  

---

## Структура проєкту

```txt
src/
  main.ts
  app.module.ts

  prisma/
    prisma.module.ts
    prisma.service.ts

  players/
    players.module.ts
    players.controller.ts
    players.service.ts
    dto/
      create-player.dto.ts
      update-player.dto.ts

  tournaments/
    tournaments.module.ts
    tournaments.controller.ts
    tournaments.service.ts
    dto/
      create-tournament.dto.ts

  matches/
    matches.module.ts
    matches.controller.ts
    matches.service.ts
    dto/
      create-match.dto.ts

  leaderboard/
    leaderboard.module.ts
    leaderboard.controller.ts
    leaderboard.service.ts

prisma/
  schema.prisma
  migrations/

Основні ендпоінти
Players (гравці)
Метод	URL	Опис
POST	/players	Створити гравця
GET	/players	Отримати всіх
GET	/players/:id	Отримати одного
PATCH	/players/:id	Оновити
DELETE	/players/:id	Видалити
Tournaments (турніри)
Метод	URL	Опис
POST	/tournaments	Створити турнір
GET	/tournaments	Список турнірів
Matches (матчі)
Метод	URL	Опис
POST	/matches	Створити матч + оновити рейтинги
GET	/matches	Отримати всі матчі

Leaderboard (лідерборд)
Метод	URL	Опис
GET	/leaderboard/global	Глобальний рейтинг
GET	/leaderboard/tournament/:id	Рейтинг по турніру
Алгоритм ELO

Формула:
ExpectedScoreA = 1 / (1 + 10 ^ ((ratingB - ratingA) / 400))
NewRatingA = OldRatingA + K * (ActualScoreA - ExpectedScoreA)
де:
K = 32
ActualScoreA:
перемога → 1
нічия → 0.5
поразка → 0
