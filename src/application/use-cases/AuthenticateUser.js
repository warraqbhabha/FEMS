/**
 * Use Case: AuthenticateUser
 * 
 * Orchestrates the business logic for authenticating a user
 * and generating an access token.
 */
class AuthenticateUser {
  /**
   * @param {import('../../ports/IUserRepository')} userRepository 
   * @param {import('../../ports/IPasswordManager')} passwordManager 
   * @param {import('../../ports/ITokenManager')} tokenManager 
   */
  constructor(userRepository, passwordManager, tokenManager) {
    this.userRepository = userRepository;
    this.passwordManager = passwordManager;
    this.tokenManager = tokenManager;
  }

  /**
   * Executes the use case.
   * @param {string} phoneNumber 
   * @param {string} password 
   * @returns {Promise<Object>} An object containing the token and user entity.
   */
  async execute(phoneNumber, password) {
    // 1. Retrieve the user by phone number via the port
    const user = await this.userRepository.findByPhoneNumber(phoneNumber);
    if (!user) {
      throw new Error('Invalid phone number or password.');
    }

    // 2. Compare the password via the port
    const isPasswordValid = await this.passwordManager.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid phone number or password.');
    }

    // 3. Generate a token via the port
    const tokenPayload = {
      id: user.id,
      role: user.role,
      assignedLocation: user.assignedLocation
    };
    const token = this.tokenManager.generateToken(tokenPayload);

    // Return the generated token and the user entity (without exposing the hash if needed)
    return { token, user };
  }
}

module.exports = AuthenticateUser;
