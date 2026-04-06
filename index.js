const express = require("express");
const app = express();

app.use(express.json());

// ---------------- USERS ----------------
let users = [];

app.post("/users", (req, res) => {
    const user = req.body;
    users.push(user);
    res.json({ message: "User added", user });
});

app.get("/users", (req, res) => {
    res.json(users);
});

// ---------------- ROLE MIDDLEWARE ----------------
function checkRole(allowedRoles) {
    return (req, res, next) => {
        const role = req.headers["role"];

        console.log("Role:", role);

        if (!role || !allowedRoles.includes(role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        next();
    };
}

// ---------------- RECORDS ----------------
let records = [];

// ADMIN only
app.post("/records", checkRole(["ADMIN"]), (req, res) => {
    const record = req.body;
    records.push(record);
    res.json({ message: "Record added", record });
});

// ADMIN + ANALYST
app.get("/records", checkRole(["ADMIN", "ANALYST"]), (req, res) => {
    res.json(records);
});

// ---------------- DASHBOARD ----------------
app.get("/dashboard", checkRole(["ADMIN", "ANALYST"]), (req, res) => {
    let income = 0;
    let expense = 0;

    records.forEach(r => {
        if (r.type === "income") {
            income += r.amount;
        } else if (r.type === "expense") {
            expense += r.amount;
        }
    });

    res.json({
        totalIncome: income,
        totalExpense: expense,
        balance: income - expense
    });
});

// ---------------- HOME ----------------
app.get("/", (req, res) => {
    res.send("Server is running");
});

// ---------------- SERVER ----------------
app.listen(3000, () => {
    console.log("Server started on port 3000");
});