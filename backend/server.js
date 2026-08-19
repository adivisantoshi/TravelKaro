const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("./db");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;

const JWT_SECRET = process.env.JWT_SECRET || "travelkaro_secret_key";

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(
  cors({
    origin: "*",
  }),
);

app.use(express.json());

// ======================================================
// BASIC TEST ROUTE
// ======================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TravelKaro backend is running",
  });
});

// ======================================================
// TEST DATABASE
// ======================================================

app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      message: "Database connected successfully",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// ======================================================
// CREATE / UPDATE TABLES
// ======================================================

app.get("/api/create-table", async (req, res) => {
  try {
    // USERS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // TRIPS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trips (
        id SERIAL PRIMARY KEY,
        destination VARCHAR(255) NOT NULL,
        days INTEGER NOT NULL,
        travelers VARCHAR(100) NOT NULL,
        budget VARCHAR(100) NOT NULL,
        itinerary JSONB NOT NULL,
        transportation TEXT,
        additional_tips TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ADD USER ID IF TABLE ALREADY EXISTED
    await pool.query(`
      ALTER TABLE trips
      ADD COLUMN IF NOT EXISTS user_id INTEGER
      REFERENCES users(id);
    `);

    res.json({
      success: true,
      message: "Users and trips tables are ready",
    });
  } catch (error) {
    console.error("Table creation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create/update tables",
    });
  }
});

// ======================================================
// SIGN UP
// ======================================================

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [cleanEmail],
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `
        INSERT INTO users
        (name, email, password)
        VALUES ($1, $2, $3)
        RETURNING id, name, email;
        `,
      [name.trim(), cleanEmail, hashedPassword],
    );

    const user = result.rows[0];

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create account",
    });
  }
});

// ======================================================
// LOGIN
// ======================================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const result = await pool.query(
      `
        SELECT id, name, email, password
        FROM users
        WHERE email = $1
        `,
      [cleanEmail],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to login",
    });
  }
});

// ======================================================
// SAVE TRIP
// ======================================================

app.post("/api/trips", async (req, res) => {
  try {
    const {
      user_id,
      destination,
      days,
      travelers,
      budget,
      itinerary,
      transportation,
      additional_tips,
    } = req.body;

    if (
      !user_id ||
      !destination ||
      !days ||
      !travelers ||
      !budget ||
      !itinerary
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required trip information",
      });
    }

    const userResult = await pool.query("SELECT id FROM users WHERE id = $1", [
      user_id,
    ]);

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid user",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO trips
        (
          user_id,
          destination,
          days,
          travelers,
          budget,
          itinerary,
          transportation,
          additional_tips
        )
        VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
        `,
      [
        user_id,
        destination,
        days,
        travelers,
        budget,
        JSON.stringify(itinerary),
        transportation || "",
        additional_tips || "",
      ],
    );

    res.status(201).json({
      success: true,
      message: "Trip saved successfully",
      trip: result.rows[0],
    });
  } catch (error) {
    console.error("Error saving trip:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save trip",
    });
  }
});

// ======================================================
// GET USER'S TRIPS
// ======================================================

app.get("/api/trips/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `
          SELECT *
          FROM trips
          WHERE user_id = $1
          ORDER BY created_at DESC
          `,
      [userId],
    );

    const trips = result.rows.map((trip) => ({
      ...trip,

      itinerary:
        typeof trip.itinerary === "string"
          ? JSON.parse(trip.itinerary)
          : trip.itinerary,
    }));

    res.json({
      success: true,
      trips,
    });
  } catch (error) {
    console.error("Error fetching user's trips:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch user's trips",
    });
  }
});

// ======================================================
// GET ONE TRIP
// ======================================================

app.get("/api/trips/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { user_id } = req.query;

    if (!user_id) {
      return res.status(401).json({
        success: false,
        message: "Please sign in to view this trip",
      });
    }

    const result = await pool.query(
      `
          SELECT *
          FROM trips
          WHERE id = $1
          AND user_id = $2
          `,
      [id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Trip not found or you do not have access to it",
      });
    }

    const trip = result.rows[0];

    res.json({
      success: true,

      trip: {
        ...trip,

        itinerary:
          typeof trip.itinerary === "string"
            ? JSON.parse(trip.itinerary)
            : trip.itinerary,
      },
    });
  } catch (error) {
    console.error("Error fetching trip:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch trip",
    });
  }
});

// ======================================================
// START SERVER
// ======================================================

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TravelKaro backend running on port ${PORT}`);
});
