import express from "express";
const router = express.Router();
import { pool } from "../db.js"


router.get("/day", async (req, res) => {
    try {
      const { date } = req.query;
  
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ error: "date must be YYYY-MM-DD" });
      }
  
      const start = `${date} 09:00:00`;
      const end = `${date} 21:00:00`;
  
      const sql = `
        SELECT b.booking_id,
               b.user_id,
               s.starts_at
        FROM bookings b
        JOIN time_slots s ON b.slot_id = s.slot_id
        WHERE s.starts_at >= ?
          AND s.starts_at < ?
        ORDER BY s.starts_at;
      `;
  
      const [rows] = await pool.query(sql, [start, end]);
  
      res.json({
        date,
        count: rows.length,
        result: rows
      });
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
});

router.post("/bookings", async (req, res) => {
    const { slot_id, table_id, user_id } = req.body;
  
    if (!slot_id || !table_id || !user_id) {
      return res.status(400).json({ error: "slot_id, table_id and user_id are required" });
    }
  
    try {
      await pool.query(
        `
        INSERT INTO bookings (slot_id, table_id, user_id)
        VALUES (?, ?, ?)
        `,
        [slot_id, table_id, user_id]
      );
  
      res.status(201).json({
        message: "Booking successful",
        slot_id,
        table_id,
        user_id
      });
  
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          error: "That table is already booked for this time slot"
        });
      }
  
      if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
          error: "Invalid slot_id or table_id"
        });
      }
  
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
});



export default router;