require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = process.env.JWT_SECRET || "muffin";

// Connect to MongoDB
mongoose
    .connect(
        process.env.MONGO_URI ||
        "mongodb+srv://Cookie_db:<Cookieman2002>@cluster0.jtfz02a.mongodb.net/",
    )
    .then(() => console.log("MongoDB connected ✅"))
    .catch((err) => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });
app.get("/api/users", async (req, res) => {
    try {
        // .find() gets all users. Because we set select: false on password in the schema,
        // it will automatically hide the passwords!
        const users = await User.find({});
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Invalid ID format' });
    }
});
// Login endpoint
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res
                .status(400)
                .json({ message: "Username and password required" });
        }

        // .select('+password') because we set select:false on the schema
        const user = await User.findOne({
            username: username.toLowerCase(),
        }).select("+password");

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                username: user.username,
                role: user.role,
                name: user.name,
            },
            SECRET,
            { expiresIn: "1h" },
        );

        return res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                name: user.name,
            },
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
