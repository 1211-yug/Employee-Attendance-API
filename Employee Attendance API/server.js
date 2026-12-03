import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import auth from "./middleware/auth.js"
import Attendance from "./models/Attendance.js"
import Faculty from "./models/Faculty.js";

dotenv.config();

const app = express();

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully.");
    })
    .catch((error) => {
        console.log("MongoDB Error: ", error.message);
    });

const getTodayDate = () => {
    
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

app.post("/api/faculty/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters."
            });
        }

        const existingFaculty = await Faculty.findOne({ email });

        if (existingFaculty) {
            return res.status(409).json({
                message: "Faculty already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const faculty = await Faculty.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            success: true,
            message: "Faculty registered successfully.",
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
})

app.post("/api/faculty/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const faculty = await Faculty.findOne({ email })
            .select("+password");

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            faculty.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password."
            });
        }

        const token = jwt.sign(
            {
                id: faculty._id,
                email: faculty.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login is successfully.",
            token,
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



app.post("/api/attendance/mark", auth, async (req, res) => {
    try {
        const date = getTodayDate();

        const existingAttendance = await Attendance.findOne({
            faculty: req.faculty.id,
            date
        });

        if (existingAttendance) {
            return res.status(409).json({
                message: "Attendance already marked today."
            });
        }

        const attendance = await Attendance.create({
            faculty: req.faculty.id,
            date,
            status: "Present"
        });

        res.status(201).json({
            success: true,
            message: "Attendance marked successfully.",
            attendance
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Attendance already marked today."
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
});


app.get("/api/attendance/today", auth, async (req, res) => {
    try {
        const date = getTodayDate();

        const attendance = await Attendance.find({
            faculty: req.faculty.id,
            date
        }).populate("faculty", "name email");

        res.status(200).json({
            success: true,
            date,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

app.get("/api/attendance", auth, async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Please provide date"
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Date format must be YYYY-MM-DD"
            });
        }

        const parsedDate = new Date(`${date}T00:00:00Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        const attendance = await Attendance.find({
            faculty: req.faculty.id,
            date
        }).populate("faculty", "name email");

        res.status(200).json({
            success: true,
            date,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port. ${PORT}`);
});