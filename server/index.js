import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db.js"
import coaches_router from "./routes/coaches.js";
import plans_router from "./routes/plans.js";
import bookings_router from "./routes/bookings.js";

const app = express();
app.use(express.json());
const PORT = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use('/coaches', coaches_router);
app.use('/plans', plans_router);
app.use("/images", express.static(path.join(__dirname, "../images")));
app.use("/bookings", bookings_router)

// basic route
app.get("/", (req, res) => {
    res.send("Node Server Is running!")
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
});


app.get("/test-db", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT 1 AS test");
      res.json({
        status: "Connected ✅",
        result: rows[0]
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        status: "Failed ❌",
        error: err.message
      });
    }
  });
