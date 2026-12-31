const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: "https://jwt-student-app-frontend.vercel.app"
}));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "Thanusri@113";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

// Demo user store
let users = [];
let students = [
    { id: 1, name: "Ravi", course: "Java Full Stack" },
    { id: 2, name: "Kiran", course: "ReactJS" },
    { id: 3, name: "Suresh", course: "Angular" }
];

async function initializeUser() {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    users.push({
        id: 1,
        username: "admin",
        password: hashedPassword
    });
}

// POST /api/login - public login endpoint
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = users.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.json({
            message: "Login successful",
            token,
            username: user.username
        });
    } catch (err) {
        console.error("LOGIN ERROR:", err);
        res.status(500).json({ message: err.message });
    }
});

// JWT authentication middleware
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Token missing."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}

// GET /api/students - protected endpoint
app.get("/api/students", verifyToken, (req, res) => {
    res.json({
        message: "Students retrieved successfully",
        user: req.user.username,
        students
    });
});

// POST /api/students - protected endpoint
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;

    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const isDuplicate = students.some(
        (s) =>
            s.name.trim().toLowerCase() === name.trim().toLowerCase() &&
            s.course.trim().toLowerCase() === course.trim().toLowerCase()
    );

    if (isDuplicate) {
        return res.status(409).json({
            message: "Duplicate record: Student with this name and course already exists."
        });
    }

    const newStudent = {
        id: Date.now(),
        name: name.trim(),
        course: course.trim()
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});
// PUT /api/students/:id - protected endpoint
app.put("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const { name, course } = req.body;

    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const index = students.findIndex(s => s.id === id);
    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const isDuplicate = students.some(
        (s) =>
            s.id !== id &&
            s.name.trim().toLowerCase() === name.trim().toLowerCase() &&
            s.course.trim().toLowerCase() === course.trim().toLowerCase()
    );

    if (isDuplicate) {
        return res.status(409).json({
            message: "Duplicate record: Student with this name and course already exists."
        });
    }

    students[index] = {
        ...students[index],
        name: name.trim(),
        course: course.trim()
    };

    res.json({
        message: "Student updated successfully",
        student: students[index]
    });
});


// DELETE /api/students/:id - protected endpoint
app.delete("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const initialLength = students.length;

    students = students.filter(s => s.id !== id);

    if (students.length === initialLength) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.json({
        message: "Student deleted successfully"
    });
});

const PORT = process.env.PORT || 5000;

initializeUser().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
