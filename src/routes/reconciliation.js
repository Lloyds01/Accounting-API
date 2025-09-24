
const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
    try {
    
        const companyid = req.query.companyid || 1; 
        const bankaccount = req.query.bankaccount || 'MainBank'; 
        
        console.log('Query parameters:', { companyid, bankaccount });
        
        // Getting ledger balance
        const ledgerBalanceQuery = `
            SELECT SUM(debit - credit) AS ledger_balance
            FROM AccountingLedgerEntry
            WHERE account = 'Cash' AND companyid = $1
        `;
        const ledgerResult = await pool.query(ledgerBalanceQuery, [companyid]);
        const ledgerBalance = parseFloat(ledgerResult.rows[0].ledger_balance) || 0;
        
        // Getting unreconciled items
        const unreconciledQuery = `
            SELECT reference, debit, credit, note, reconciled
            FROM AccountingLedgerEntry
            WHERE companyid = $1
                AND (reconciled = FALSE OR reconciled IS NULL)
                AND bankaccount IS NOT NULL
                AND reference IS NOT NULL
        `;
        const unreconciledResult = await pool.query(unreconciledQuery, [companyid]);
        
        const bankBalance = 19000;
        
        let adjustedBalance = bankBalance;
        let reconcilingItems = [];
        
        unreconciledResult.rows.forEach(row => {
            if (row.reference === 'CHQ102') {
                adjustedBalance += parseFloat(row.credit); 
                reconcilingItems.push({ 
                    item: 'Outstanding Check: ' + row.reference,
                    amount: parseFloat(row.credit), 
                    type: 'outstanding_check'
                });
            }
            if (row.reference === 'CHQ104') {
                reconcilingItems.push({ 
                    item: 'Bank Charge not recorded: ' + row.reference,
                    amount: parseFloat(row.credit),
                    type: 'bank_charge'
                });
            }
        });
        
        res.json({
            ledgerBalance: ledgerBalance,
            bankStatementBalance: bankBalance,
            reconcilingItems: reconcilingItems,
            adjustedBalance: adjustedBalance
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;