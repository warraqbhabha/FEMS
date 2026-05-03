/**
 * Port: IUserRepository
 * 
 * Defines the contract for user data persistence.
 * Any repository adapter must implement these methods.
 */
class IUserRepository {
  /**
   * Saves a User entity.
   * @param {import('../../domain/User')} user The user domain entity to save.
   * @returns {Promise<import('../../domain/User')>} The saved user entity.
   */
  async save(user) {
    throw new Error('Method not implemented: save(user)');
  }

  /**
   * Finds a user by their phone number.
   * @param {string} phoneNumber The phone number to search for.
   * @returns {Promise<import('../../domain/User')|null>} The found user or null.
   */
  async findByPhoneNumber(phoneNumber) {
    throw new Error('Method not implemented: findByPhoneNumber(phoneNumber)');
  }

  /**
   * Finds a user by their ID.
   * @param {string} id The user ID.
   * @returns {Promise<import('../../domain/User')|null>} The found user or null.
   */
  async findById(id) {
    throw new Error('Method not implemented: findById(id)');
  }
  /**
   * Finds all employees assigned to a specific location.
   * @param {string} location 
   * @returns {Promise<import('../domain/User')[]>}
   */
  async findEmployeesByLocation(location) {
    throw new Error('Method not implemented: findEmployeesByLocation');
  }
}

module.exports = IUserRepository;
