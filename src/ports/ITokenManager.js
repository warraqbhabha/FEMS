/**
 * Port: ITokenManager
 * 
 * Defines the contract for generating and verifying authentication tokens (e.g., JWT).
 */
class ITokenManager {
  /**
   * Generates a token for the given payload.
   * @param {Object} payload The data to encode in the token.
   * @returns {string} The generated token.
   */
  generateToken(payload) {
    throw new Error('Method not implemented: generateToken(payload)');
  }

  /**
   * Verifies and decodes a token.
   * @param {string} token The token to verify.
   * @returns {Object} The decoded payload.
   */
  verifyToken(token) {
    throw new Error('Method not implemented: verifyToken(token)');
  }
}

module.exports = ITokenManager;
