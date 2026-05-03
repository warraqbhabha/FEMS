/**
 * Use Case: GetEmployeesForManager
 * 
 * Fetches all employees assigned to the manager's location.
 */
class GetEmployeesForManager {
  /**
   * @param {import('../../ports/IUserRepository')} userRepository 
   */
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location 
   * @param {string} role 
   * @returns {Promise<import('../../domain/User')[]>}
   */
  async execute(location, role) {
    if (role !== 'Manager' && role !== 'Owner') {
      throw new Error('Unauthorized: Only management can view employee lists.');
    }

    if (!location) {
      throw new Error('Location is required to fetch employees.');
    }

    return await this.userRepository.findEmployeesByLocation(location);
  }
}

module.exports = GetEmployeesForManager;
