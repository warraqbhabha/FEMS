const bcrypt = require('bcrypt');
const IPasswordManager = require('../../../ports/IPasswordManager');

/**
 * Driven Adapter: BcryptPasswordManager
 * 
 * Implements the IPasswordManager port using the 'bcrypt' library.
 */
class BcryptPasswordManager extends IPasswordManager {
  constructor(saltRounds = 10) {
    super();
    this.saltRounds = saltRounds;
  }

  async hash(password) {
    const salt = await bcrypt.genSalt(this.saltRounds);
    return await bcrypt.hash(password, salt);
  }

  async compare(plain, hashed) {
    return await bcrypt.compare(plain, hashed);
  }
}

module.exports = BcryptPasswordManager;
