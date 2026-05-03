/**
 * Use Case: ChangePassword
 *
 * Orchestrates updating the authenticated user's password.
 */
class ChangePassword {
  /**
   * @param {import('../../ports/IUserRepository')} userRepository
   * @param {import('../../ports/IPasswordManager')} passwordManager
   */
  constructor(userRepository, passwordManager) {
    this.userRepository = userRepository;
    this.passwordManager = passwordManager;
  }

  /**
   * Executes the use case.
   * @param {string} userId
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<import('../../domain/User')>}
   */
  async execute(userId, currentPassword, newPassword) {
    if (!currentPassword || !newPassword) {
      throw new Error('Current and new passwords are required.');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }

    const isValid = await this.passwordManager.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new Error('Current password is incorrect.');
    }

    user.passwordHash = await this.passwordManager.hash(newPassword);

    return await this.userRepository.save(user);
  }
}

module.exports = ChangePassword;
