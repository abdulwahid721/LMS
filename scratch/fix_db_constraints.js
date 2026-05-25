const pool = require('../src/config/db');

async function fixConstraints() {
  try {
    console.log('Updating constraints...');
    
    // Drop old constraints
    await pool.query('ALTER TABLE cases DROP CONSTRAINT IF EXISTS transactions_transaction_type_check');
    
    // Add new constraint for case_type
    await pool.query(`
      ALTER TABLE cases ADD CONSTRAINT transactions_transaction_type_check 
      CHECK (case_type IN ('sale', 'inheritance', 'mortgage', 'lease', 'gift', 'Land Transfer', 'Complaint', 'Valuation', 'Land Bank Request', 'Migration'))
    `);
    
    // Also ensure case_status allows 'pending' (which we already fixed in code, but let's make sure it's correct)
    // Actually, the current constraint for status already allows 'pending'.
    
    console.log('Constraints updated successfully!');
  } catch (err) {
    console.error('Failed to update constraints:', err.message);
  } finally {
    process.exit();
  }
}

fixConstraints();
