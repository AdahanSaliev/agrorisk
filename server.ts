import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import { initDb } from "./src/server/init_db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;
  
  app.use(cors());
  app.use(express.json());

  // Initialize DB and Seed data
  const db = initDb();

  // API Routes
  const apiRouter = express.Router();

  apiRouter.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  apiRouter.post("/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  apiRouter.get("/regions", (req, res) => {
    const regions = db.prepare("SELECT * FROM regions").all();
    res.json(regions);
  });

  apiRouter.get("/crops", (req, res) => {
    const crops = db.prepare("SELECT * FROM crops").all();
    res.json(crops);
  });

  apiRouter.get("/stats", (req, res) => {
    const totalPredictions = db.prepare("SELECT COUNT(*) as count FROM risk_predictions").get() as any;
    const totalRegions = db.prepare("SELECT COUNT(*) as count FROM regions").get() as any;
    const totalCrops = db.prepare("SELECT COUNT(*) as count FROM crops").get() as any;
    
    // Most dangerous region (highest critical risks)
    const hotRegion = db.prepare(`
      SELECT regions.name, COUNT(*) as risk_count 
      FROM risk_predictions 
      JOIN regions ON risk_predictions.region_id = regions.id 
      WHERE risk_level IN ('Высокий', 'Критический') 
      GROUP BY region_id 
      ORDER BY risk_count DESC LIMIT 1
    `).get() as any;

    const hotCrop = db.prepare(`
      SELECT crops.name, COUNT(*) as risk_count 
      FROM risk_predictions 
      JOIN crops ON risk_predictions.crop_id = crops.id 
      WHERE risk_level IN ('Высокий', 'Критический') 
      GROUP BY crop_id 
      ORDER BY risk_count DESC LIMIT 1
    `).get() as any;

    res.json({
      predictions: totalPredictions.count,
      regions: totalRegions.count,
      crops: totalCrops.count,
      mostDangerousRegion: hotRegion ? hotRegion.name : "Неизвестно",
      mostDangerousCrop: hotCrop ? hotCrop.name : "Неизвестно"
    });
  });

  apiRouter.get("/dashboard-charts", (req, res) => {
    // Risk distribution
    const risks = db.prepare(`
      SELECT risk_level as name, COUNT(*) as value 
      FROM risk_predictions 
      GROUP BY risk_level
    `).all();

    // Risks by region
    const byRegion = db.prepare(`
      SELECT regions.name, COUNT(*) as risk_count 
      FROM risk_predictions 
      JOIN regions ON risk_predictions.region_id = regions.id 
      WHERE risk_level IN ('Высокий', 'Критический')
      GROUP BY region_id
      ORDER BY risk_count DESC
    `).all();

    res.json({ risks, byRegion });
  });

  apiRouter.get("/history", (req, res) => {
    const history = db.prepare(`
      SELECT rp.id, r.name as region_name, c.name as crop_name, rp.risk_type, rp.risk_level, rp.recommendation, rp.prediction_date
      FROM risk_predictions rp
      JOIN regions r ON rp.region_id = r.id
      JOIN crops c ON rp.crop_id = c.id
      ORDER BY rp.prediction_date DESC
      LIMIT 100
    `).all();
    res.json(history);
  });

  apiRouter.post("/predict", (req, res) => {
    const { region_id, cmp_crop_id, district, temperature, humidity, rainfall, wind_speed, soil_type } = req.body;
    
    // Basic logic mapping for risk simulation
    let risks = [];
    if (temperature > 35 && rainfall < 5) risks.push({ risk_type: "Засуха", risk_level: "Критический", rec: "Увеличить орошение, применить мульчирование" });
    else if (temperature > 30 && rainfall < 10) risks.push({ risk_type: "Засуха", risk_level: "Высокий", rec: "Увеличить орошение" });
    
    if (rainfall > 30) risks.push({ risk_type: "Наводнение", risk_level: "Высокий", rec: "Обеспечить дренаж, вырыть отводные каналы" });
    
    if (humidity > 80 && temperature > 20) risks.push({ risk_type: "Болезни", risk_level: "Высокий", rec: "Провести обработку фунгицидами" });
    
    if (temperature < 5) risks.push({ risk_type: "Заморозки", risk_level: "Критический", rec: "Использовать укрывные материалы" });
    
    if (wind_speed > 20) risks.push({ risk_type: "Ветер", risk_level: "Критический", rec: "Установить защитные полосы, укрепить теплицы" });
    else if (wind_speed > 15) risks.push({ risk_type: "Эрозия почвы", risk_level: "Высокий", rec: "Посев покровных культур" });

    if (risks.length === 0) {
      risks.push({ risk_type: "Все в норме", risk_level: "Низкий", rec: "Продолжать стандартный уход" });
    }

    const today = new Date().toISOString();
    const insertPred = db.prepare('INSERT INTO risk_predictions (region_id, crop_id, risk_type, risk_level, recommendation, prediction_date) VALUES (?, ?, ?, ?, ?, ?)');
    
    for (const r of risks) {
      if (r.risk_type !== "Все в норме") {
        insertPred.run(region_id, cmp_crop_id, r.risk_type, r.risk_level, r.rec, today);
      }
    }

    res.json({ results: risks });
  });

  app.use("/api", apiRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
