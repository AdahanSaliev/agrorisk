# AgroRisk System KG

Интеллектуальная информационная система для прогнозирования природных рисков в сельском хозяйстве Кыргызской Республики. Система анализирует погодные показатели, характеристики сельскохозяйственных культур и региональные данные для оценки рисков.

## Структурная архитектура
В рамках данной среды (AI Studio Cloud Build) стек был адаптирован для максимальной производительности в контейнерах: React 18 / Express.js / REST API / SQLite_Relational.

### Структура каталогов
```
/agro-risk-system
├── database/            # SQL-система и скрипты
│   ├── agro.db          # Сгенерированная БД (>5000 строк)
│   └── schema.sql       # SQL схема
├── src/                 # Frontend (React + Tailwind + Glassmorphism)
│   ├── pages/           # Экраны (Dashboard, Map, Prediction, History)
│   ├── server/          # Backend (REST API Controllers, init_db.ts)
│   ├── App.tsx          # MVC Router UI
│   └── index.css        # Tailwind directives + NASA Theme
├── server.ts            # Точка входа Express / REST Server
├── vite.config.ts       # Инициализатор
└── package.json         # Зависимости проекта
```

## Функции
- 🗺️ **Интерактивная карта** и мониторинг климата (7 областей КР).
- 🧠 **Прогнозирование** вероятности: Засуха, Наводнение, Болезни, Заморозки.
- 📊 **Ранжирование угроз** и аналитика в реальном времени.
- 📁 **Экспорт** (Excel + PDF) и поиск по архиву прогнозов.
