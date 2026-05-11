const { query } = require('../db');

async function logAudit(userId, action, entityType, entityId, oldData, newData, ipAddress) {
  try {
    await query(
      `INSERT INTO audit_log (user_id, action, entity_type, entity_id, old_data, new_data, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7::inet)`,
      [userId, action, entityType, entityId,
       oldData ? JSON.stringify(oldData) : null,
       newData ? JSON.stringify(newData) : null,
       ipAddress || null]
    );
  } catch (err) {
    // Audit failures must never break main flow
    console.error('Audit log failed:', err.message);
  }
}

module.exports = { logAudit };
