import express from "express";
const router = express.Router();
import { pool } from "../db.js"


router.get("/get-coaches", async(req, res) => {
    try {
        const [rows] = await pool.query("SELECT id, first_name, last_name, email, phone_number FROM coach");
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

router.post("/coaches", async (req, res) => {
    try {
        const { first_name, last_name, email, phone_number } = req.body;

        // Basic validation
        if (!first_name || !last_name || !email) {
            return res.status(400).json({
                error: "first_name, last_name and email are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO coach (first_name, last_name, email, phone_number)
             VALUES (?, ?, ?, ?)`,
            [first_name, last_name, email, phone_number]
        );

        res.status(201).json({
            message: "Coach created successfully ✅",
            coach_id: result.insertId
        });

    } catch (err) {
        console.error(err);

        // Handle duplicate email error
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Email already exists"
            });
        }

        res.status(500).json({
            error: err.message
        });
    }
});

export default router;
