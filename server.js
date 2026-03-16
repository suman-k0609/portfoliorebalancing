const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("./model_portfolio.db");


// Get portfolio data
app.get("/portfolio", (req, res) => {

    db.all("SELECT * FROM model_funds", [], (err, funds) => {

        db.all("SELECT * FROM client_holdings WHERE client_id='C001'", [], (err, holdings) => {

            res.json({ funds, holdings });

        });

    });

});


// Save rebalance session
app.post("/save-rebalance", (req, res) => {

    const { portfolio_value, total_buy, total_sell, cash_needed, items } = req.body;

    db.run(
        `INSERT INTO rebalance_sessions 
        (client_id, created_at, portfolio_value, total_to_buy, total_to_sell, net_cash_needed, status)
        VALUES ('C001', datetime('now'), ?, ?, ?, ?, 'PENDING')`,
        [portfolio_value, total_buy, total_sell, cash_needed],
        function (err) {

            const sessionId = this.lastID;

            items.forEach(item => {

                db.run(
                    `INSERT INTO rebalance_items
                    (session_id, fund_id, fund_name, action, amount, current_pct, target_pct, post_rebalance_pct, is_model_fund)
                    VALUES (?,?,?,?,?,?,?,?,?)`,
                    [
                        sessionId,
                        item.fund_id,
                        item.fund_name,
                        item.action,
                        item.amount,
                        item.current_pct,
                        item.target_pct,
                        item.target_pct,
                        item.is_model_fund
                    ]
                );

            });

            res.json({ message: "Saved successfully" });

        }
    );

});


// Get history
app.get("/history", (req, res) => {

    db.all("SELECT * FROM rebalance_sessions", [], (err, rows) => {

        res.json(rows);

    });

});


// Update model plan
app.post("/update-plan", (req, res) => {

    const funds = req.body;

    funds.forEach(f => {

        db.run(
            `UPDATE model_funds SET allocation_pct=? WHERE fund_id=?`,
            [f.allocation_pct, f.fund_id]
        );

    });

    res.json({ message: "Plan updated" });

});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});