import express from "express";
import { pool } from "./db.js"
import coaches_router from "./routes/coaches.js";
import plans_router from "./routes/plans.js";

const app = express();
app.use(express.json());
const PORT = 3000;


app.use('/coaches', coaches_router);
app.use('/plans', plans_router);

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