
const express = require('express');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api/cashflow', require('./routes/cashflow'));
app.use('/api/reconcile', require('./routes/reconciliation'));

app.get('/', (req, res) => {
    res.json({ message: 'Accounting API is running!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


app.get('/debug-cash', async (req, res) => {
    try {
        // All accounts 
        const accountsResult = await pool.query(`
            SELECT DISTINCT account 
            FROM AccountingLedgerEntry 
            WHERE companyid = 1
        `);
        
        // All entries 
        const cashEntriesResult = await pool.query(`
            SELECT id, account, debit, credit, note 
            FROM AccountingLedgerEntry 
            WHERE companyid = 1 
            AND (account ILIKE '%cash%' OR debit > 0 OR credit > 0)
            ORDER BY id
        `);
        
        
        const cashBalanceResult = await pool.query(`
            SELECT SUM(debit - credit) AS balance 
            FROM AccountingLedgerEntry 
            WHERE account = 'Cash' AND companyid = 1
        `);
        
        res.json({
            allAccounts: accountsResult.rows,
            cashRelatedEntries: cashEntriesResult.rows,
            cashBalance: cashBalanceResult.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});