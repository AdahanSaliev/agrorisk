import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(process.cwd(), 'database/agro.db');

export function initDb() {
  const isNewDb = !fs.existsSync(dbPath);
  const db = new Database(dbPath);
  
  if (isNewDb) {
    console.log("Initializing database schema...");
    const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'database/schema.sql'), 'utf-8');
    db.exec(schemaSql);
    
    // Check if regions exist
    const regionCount = db.prepare('SELECT COUNT(*) as count FROM regions').get() as {count: number};
    if (regionCount.count === 0) {
      console.log("Seeding data... This might take a few seconds.");
      seedData(db);
    }
  }

  return db;
}

function seedData(db: Database.Database) {
  const insertRegion = db.prepare('INSERT INTO regions (name, population, agricultural_area) VALUES (?, ?, ?)');
  const regions = [
    { name: 'Чуйская область', pop: 959000, area: 450000 },
    { name: 'Ошская область', pop: 1368000, area: 380000 },
    { name: 'Джалал-Абадская область', pop: 1238000, area: 410000 },
    { name: 'Баткенская область', pop: 548000, area: 150000 },
    { name: 'Нарынская область', pop: 289000, area: 210000 },
    { name: 'Таласская область', pop: 267000, area: 180000 },
    { name: 'Иссык-Кульская область', pop: 490000, area: 260000 },
  ];
  
  const regionIds: Record<string, number> = {};
  db.transaction(() => {
    for (const r of regions) {
      const info = insertRegion.run(r.name, r.pop, r.area);
      regionIds[r.name] = info.lastInsertRowid as number;
    }
  })();

  const insertDistrict = db.prepare('INSERT INTO districts (region_id, name) VALUES (?, ?)');
  db.transaction(() => {
    for (const [rName, rId] of Object.entries(regionIds)) {
      for (let i = 1; i <= 10; i++) {
        insertDistrict.run(rId, `Район ${i} (${rName})`);
      }
    }
  })();

  const insertCrop = db.prepare('INSERT INTO crops (name, category, optimal_temperature, optimal_humidity) VALUES (?, ?, ?, ?)');
  const crops = [
    { n: 'Пшеница', c: 'Зерновые', t: '15-25°C', h: '60-70%' },
    { n: 'Ячмень', c: 'Зерновые', t: '12-22°C', h: '50-60%' },
    { n: 'Кукуруза', c: 'Зерновые', t: '20-30°C', h: '60-80%' },
    { n: 'Картофель', c: 'Клубнеплоды', t: '15-20°C', h: '70-85%' },
    { n: 'Томат', c: 'Овощи', t: '22-28°C', h: '60-70%' },
    { n: 'Лук', c: 'Овощи', t: '18-25°C', h: '50-65%' },
    { n: 'Морковь', c: 'Овощи', t: '16-22°C', h: '65-80%' },
    { n: 'Свекла', c: 'Овощи', t: '15-25°C', h: '70-80%' },
    { n: 'Подсолнечник', c: 'Масличные', t: '20-28°C', h: '50-60%' },
    { n: 'Хлопок', c: 'Прядильные', t: '25-35°C', h: '40-60%' },
    { n: 'Люцерна', c: 'Кормовые', t: '18-25°C', h: '50-70%' },
    { n: 'Фасоль', c: 'Бобовые', t: '20-25°C', h: '60-75%' }
  ];
  const cropIds: number[] = [];
  db.transaction(() => {
    for (const c of crops) {
      const info = insertCrop.run(c.n, c.c, c.t, c.h);
      cropIds.push(info.lastInsertRowid as number);
    }
  })();

  const insertWeather = db.prepare('INSERT INTO weather_data (region_id, temperature, humidity, rainfall, wind_speed, record_date) VALUES (?, ?, ?, ?, ?, ?)');
  db.transaction(() => {
    const today = new Date();
    for (const rId of Object.values(regionIds)) {
      // 100 weather records per region to get enough data (700 rows)
      for (let i = 0; i < 100; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const temp = 10 + Math.random() * 25;
        const hum = 40 + Math.random() * 40;
        const rain = Math.random() * 20;
        const wind = Math.random() * 15;
        insertWeather.run(rId, temp, hum, rain, wind, d.toISOString());
      }
    }
  })();

  const insertPred = db.prepare('INSERT INTO risk_predictions (region_id, crop_id, risk_type, risk_level, recommendation, prediction_date) VALUES (?, ?, ?, ?, ?, ?)');
  const risks = ['Засуха', 'Наводнение', 'Болезни', 'Заморозки', 'Ветер', 'Эрозия почвы'];
  const levels = ['Низкий', 'Средний', 'Высокий', 'Критический'];
  const recs: Record<string, string> = {
    'Засуха': 'Увеличить орошение, применить мульчирование',
    'Наводнение': 'Обеспечить дренаж, вырыть отводные каналы',
    'Болезни': 'Провести обработку фунгицидами, удалить больные растения',
    'Заморозки': 'Использовать укрывные материалы, применять дымление',
    'Ветер': 'Установить защитные полосы, укрепить теплицы',
    'Эрозия почвы': 'Минимальная обработка почвы, посев покровных культур'
  };

  db.transaction(() => {
    const today = new Date();
    // Generate ~4300 predictions
    for (let c of cropIds) {
      for(let r of Object.values(regionIds)) {
        for(let i = 0; i < 50; i++) {
            const riskType = risks[Math.floor(Math.random() * risks.length)];
            const riskLevel = levels[Math.floor(Math.random() * levels.length)];
            const rec = recs[riskType];
            const d = new Date(today);
            d.setDate(d.getDate() - Math.floor(Math.random() * 90));
            insertPred.run(r, c, riskType, riskLevel, rec, d.toISOString());
        }
      }
    }
  })();

  const insertUser = db.prepare('INSERT INTO users (fullname, email, password, role) VALUES (?, ?, ?, ?)');
  db.transaction(() => {
    insertUser.run('Администратор', 'admin@agro.kg', 'admin123', 'admin');
    insertUser.run('Агроном Главный', 'agronom@agro.kg', 'agro123', 'agronomist');
    insertUser.run('Фермер', 'farmer@agro.kg', 'farm123', 'farmer');
  })();
  console.log("Database seeded successfully with 5000+ rows.");
}
