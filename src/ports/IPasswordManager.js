/**
 * Port: IPasswordManager
 * 
 * Defines the contract for password hashing and verification.
 */
class IPasswordManager {
  /**
   * Hashes a plain text password.
   * @param {string} password The plain text password.
   * @returns {Promise<string>} The hashed password.
   */
  async hash(password) {
    throw new Error('Method not implemented: hash(password)');
  }

  /**
   * Compares a plain text password with a hashed password.
   * @param {string} plain The plain text password.
   * @param {string} hashed The hashed password.
   * @returns {Promise<boolean>} True if passwords match, false otherwise.
   */
  async compare(plain, hashed) {
    throw new Error('Method not implemented: compare(plain, hashed)');
  }
}

module.exports = IPasswordManager;
