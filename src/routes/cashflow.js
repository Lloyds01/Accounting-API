const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
    try {
        
        const companyid = req.query.companyid || 1;
        const fromDate = req.query.fromDate || '2025-01-01';
        const toDate = req.query.toDate || '2025-01-31';
        
        console.log('Cashflow parameters:', { companyid, fromDate, toDate });
        
        const query = `
            SELECT 
                CASE 
                    WHEN note LIKE '%Loan%' OR note LIKE '%Capital Contribution%' THEN 'Financing'
                    WHEN note LIKE '%rent%' OR note LIKE '%bill%' OR note LIKE '%inventory%' OR note LIKE '%Payment received%' THEN 'Operating'
                    ELSE 'Other'
                END AS cashflow_category,
                SUM(debit) AS inflow,
                SUM(credit) AS outflow
            FROM AccountingLedgerEntry
            WHERE account = 'Cash' 
                AND bankaccount IS NOT NULL
                AND companyid = $1
                AND date BETWEEN $2 AND $3
            GROUP BY cashflow_category
        `;
        
        const result = await pool.query(query, [companyid, fromDate, toDate]);
        
        let totalInflow = 0;
        let totalOutflow = 0;
        result.rows.forEach(row => {
            totalInflow += parseFloat(row.inflow) || 0;
            totalOutflow += parseFloat(row.outflow) || 0;
        });
        
        const netChange = totalInflow - totalOutflow;
        
        const closingBalanceQuery = `
            SELECT SUM(debit - credit) AS closing_balance
            FROM AccountingLedgerEntry
            WHERE account = 'Cash'
                AND companyid = $1
                AND date <= $2
        `;
        const closingResult = await pool.query(closingBalanceQuery, [companyid, toDate]);
        const closingBalance = parseFloat(closingResult.rows[0].closing_balance) || 0;
        
        res.json({
            inflows: totalInflow,
            outflows: totalOutflow,
            netChange: netChange,
            closingBalance: closingBalance,
            details: result.rows
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;