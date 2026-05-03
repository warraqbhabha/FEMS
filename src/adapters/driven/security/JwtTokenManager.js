const jwt = require('jsonwebtoken');
const ITokenManager = require('../../../ports/ITokenManager');

/**
 * Driven Adapter: JwtTokenManager
 * 
 * Implements the ITokenManager port using the 'jsonwebtoken' library.
 */
class JwtTokenManager extends ITokenManager {
  constructor(secretKey, expiresIn = '1h') {
    super();
    this.secretKey = secretKey || process.env.JWT_SECRET || 'default_secret';
    this.expiresIn = expiresIn;
  }

  generateToken(payload) {
    return jwt.sign(payload, this.secretKey, { expiresIn: this.expiresIn });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, this.secretKey);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}

module.exports = JwtTokenManager;
