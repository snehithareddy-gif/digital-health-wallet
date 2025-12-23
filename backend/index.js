const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();

// middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));


// test route
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// REGISTER ROUTE (IMPORTANT)
app.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const query =
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

  db.run(query, [name, email, password], function (err) {
    if (err) {
      return res.status(500).json({ message: "User already exists" });
    }

    res.json({ message: "User registered successfully" });
  });
});
// LOGIN ROUTE
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  const query = "SELECT * FROM users WHERE email = ? AND password = ?";

  db.get(query, [email, password], (err, user) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  });
});
const multer = require("multer");
const path = require("path");

// storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// UPLOAD REPORT API
app.post("/upload-report", upload.single("report"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const email = req.body.email;
  const filename = req.file.filename;
  const uploadedAt = new Date().toLocaleString();

  const query = `
    INSERT INTO reports (email, filename, uploadedAt)
    VALUES (?, ?, ?)
  `;

  db.run(query, [email, filename, uploadedAt], function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json({ message: "Report uploaded successfully" });
  });
});
// ADD VITALS
app.post("/add-vitals", (req, res) => {
  const { email, bp, sugar, heartRate } = req.body;

  if (!email || !bp || !sugar || !heartRate) {
    return res.status(400).json({ message: "All vitals required" });
  }

  const date = new Date().toLocaleDateString();

  const query = `
    INSERT INTO vitals (email, bp, sugar, heartRate, date)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [email, bp, sugar, heartRate, date], function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json({ message: "Vitals saved successfully" });
  });
});

// GET VITALS
app.get("/vitals/:email", (req, res) => {
  const email = req.params.email;

  db.all(
    "SELECT * FROM vitals WHERE email = ? ORDER BY id DESC",
    [email],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      res.json(rows);
    }
  );
});
app.get("/reports/:email", (req, res) => {
  const email = req.params.email;

  db.all(
    "SELECT * FROM reports WHERE email = ? ORDER BY id DESC",
    [email],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      res.json(rows);
    }
  );
});
app.get("/reports/:email/:date", (req, res) => {
  const { email, date } = req.params;

  db.all(
    "SELECT * FROM reports WHERE email = ? AND uploadedAt LIKE ?",
    [email, `%${date}%`],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      res.json(rows);
    }
  );
});
// SHARE REPORT
app.post("/share-report", (req, res) => {
  const { reportId, ownerEmail, sharedWithEmail } = req.body;

  if (!reportId || !ownerEmail || !sharedWithEmail) {
    return res.status(400).json({ message: "All fields required" });
  }

  const query = `
    INSERT INTO shared_reports (report_id, owner_email, shared_with_email)
    VALUES (?, ?, ?)
  `;

  db.run(query, [reportId, ownerEmail, sharedWithEmail], function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ message: "Report shared successfully" });
  });
});
// GET REPORTS SHARED WITH USER
app.get("/shared-reports/:email", (req, res) => {
  const email = req.params.email;

  const query = `
    SELECT reports.*
    FROM reports
    JOIN shared_reports
    ON reports.id = shared_reports.report_id
    WHERE shared_reports.shared_with_email = ?
  `;

  db.all(query, [email], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    res.json(rows);
  });
});

// start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
