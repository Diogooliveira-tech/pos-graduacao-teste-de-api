const { randomBytes, scrypt } = require('node:crypto');
const { promisify } = require('node:util');
const deriveKey = promisify(scrypt);

exports.hashPassword = async password => {
  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(password, salt, 64);
  return `scrypt:${salt}:${hash.toString('hex')}`;
};
