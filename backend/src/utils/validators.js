function requireString(value, fieldName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    const err = new Error(`${fieldName} is required`);
    err.status = 400;
    throw err;
  }
  return value.trim();
}

function requireInt(value, fieldName) {
  const n = Number(value);
  if (!Number.isInteger(n)) {
    const err = new Error(`${fieldName} must be an integer`);
    err.status = 400;
    throw err;
  }
  return n;
}

module.exports = { requireString, requireInt };