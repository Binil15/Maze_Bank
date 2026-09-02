const pool = require('../db');

// --- Helper Function to calculate monthly payment ---
// P = Principal, r = annual interest rate, t = years
const calculateMonthlyPayment = (P, r, t) => {
    const SI = P * r * t;
    const totalPayable = P + SI;
    return totalPayable / (t * 12);
};

// --- Define your business rules ---
const MINIMUM_INCOME_CUTOFF = 30000;
const DTI_RATIO = 0.08; // 8% Debt-to-Income ratio

// --- Logic for Applying for a new loan ---
exports.applyForLoan = async (req, res) => {
    // We get all possible fields
    const { loan_type, principal_amount, duration_years, income } = req.body;
    const customer_id = req.customer.id;

    let parsedAmount = parseFloat(principal_amount);
    let parsedYears = parseInt(duration_years);
    let monthlyPayment = 0;
    
    // Store final values here
    let final_duration_months = 0;
    let final_interest_rate = 0.0;

    try {
        // --- 1. Validation and Logic per Loan Type ---
        switch (loan_type) {
            case 'Gold':
                if (!parsedAmount || !parsedYears) {
                    return res.status(400).json({ msg: 'Gold Loan: Please provide amount and duration.' });
                }
                if (parsedYears < 2) {
                    return res.status(400).json({ msg: 'Gold loan duration must be at least 2 years.' });
                }
                final_duration_months = parsedYears * 12;
                final_interest_rate = 12.00; // 12%
                break;

            case 'Housing':
                const monthlyIncome = parseFloat(income);
                if (!parsedAmount || !monthlyIncome) {
                    return res.status(400).json({ msg: 'Housing Loan: Please provide amount and monthly income.' });
                }
                
                final_duration_months = 60; // Fixed 5 years (60 months)
                final_interest_rate = 8.00; // 8%
                monthlyPayment = calculateMonthlyPayment(parsedAmount, 0.08, 5); 
                
                if (monthlyPayment > (monthlyIncome * DTI_RATIO)) {
                    return res.status(403).json({ 
                        msg: `Application rejected. Your monthly payment of $${monthlyPayment.toFixed(2)} exceeds 8% of your monthly income.` 
                    });
                }
                break;

            case 'Vehicle':
                const annualIncome = parseFloat(income);
                if (!parsedAmount || !parsedYears || !annualIncome) {
                    return res.status(400).json({ msg: 'Vehicle Loan: Please provide amount, duration, and annual income.' });
                }
                if (parsedYears < 1) {
                    return res.status(400).json({ msg: 'Vehicle loan duration must be at least 1 year.' });
                }

                final_duration_months = parsedYears * 12;
                final_interest_rate = 5.00; // 5%
                monthlyPayment = calculateMonthlyPayment(parsedAmount, 0.05, parsedYears); 
                
                const vehicleMonthlyIncome = annualIncome / 12;
                if (monthlyPayment > (vehicleMonthlyIncome * DTI_RATIO)) {
                    return res.status(403).json({ 
                        msg: `Application rejected. Your monthly payment of $${monthlyPayment.toFixed(2)} exceeds 8% of your monthly income.` 
                    });
                }
                break;

            default:
                return res.status(400).json({ msg: 'Invalid loan type.' });
        }

        // --- 2. If all checks pass, Insert the loan ---
        await pool.query(
            `INSERT INTO loans 
             (customer_id, principal_amount, remaining_amount, interest_rate, status, loan_type, duration_months) 
             VALUES (?, ?, ?, ?, 'Pending', ?, ?)`,
            [customer_id, parsedAmount, parsedAmount, final_interest_rate, loan_type, final_duration_months]
        );
        
        res.status(201).json({ msg: 'Loan application submitted successfully. It is now pending review.' });

    } catch (err) {
        console.error(err.message); // This will log the specific SQL error to your backend terminal
        res.status(500).send('Server Error');
    }
};

// --- Logic for getting a user's own loans ---
exports.getMyLoans = async (req, res) => {
    try {
        const customer_id = req.customer.id;
        
        // This query now safely selects columns that we know exist
        const [loans] = await pool.query(
            "SELECT loan_id, principal_amount, status, loan_type, applied_date, duration_months, remaining_amount, interest_rate FROM loans WHERE customer_id = ? ORDER BY applied_date DESC",
            [customer_id]
        );

        // --- Calculate payment info ---
        const loansWithCalculations = loans.map(loan => {
            const P = parseFloat(loan.principal_amount);
            const r = parseFloat(loan.interest_rate) / 100; // Convert 12.00 back to 0.12
            const t = parseInt(loan.duration_months) / 12; // Convert 24 back to 2
            
            const SI = P * r * t;
            const totalPayable = P + SI;
            const monthlyPayment = totalPayable / (t * 12);

            return {
                ...loan,
                total_to_be_paid: totalPayable.toFixed(2),
                amount_per_month: monthlyPayment.toFixed(2)
            };
        });

        res.json(loansWithCalculations);

    } catch (err) {
        console.error(err.message); // This will log the error
        res.status(500).send('Server Error');
    }
};