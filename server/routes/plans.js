import express from "express";
const router = express.Router();
import { pool } from "../db.js"

router.get("/get-plans", async(req, res) => {
    try {
        const [rows] = await pool.query("SELECT id, title, price, duration, description FROM plans");
        res.json({
            status: "Success ✅",
            result: rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "Failed ❌",
            error: err.message
        })
    }
})

router.post("/new-plan", async (req, res) => {
    try {
        const { title, price, duration, description } = req.body;

        const [result] = await pool.query(
            `INSERT INTO plans (title, price, duration, description)
             VALUES (?, ?, ?, ?)`,
            [title, price, duration, description]
        );

        res.status(201).json({
            message: "New plan created successfully ✅",
            plan_id: result.insertId
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
});

export default router;