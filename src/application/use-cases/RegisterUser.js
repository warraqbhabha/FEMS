const User = require('../../domain/User');

/**
 * Use Case: RegisterUser
 * 
 * Orchestrates the business logic for registering a new user.
 * It is completely unaware of HTTP requests or Database queries.
 */
class RegisterUser {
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
   * @param {Object} userData 
   * @returns {Promise<User>} The registered User entity.
   */
  async execute(userData) {
    const { name, role, phoneNumber, password, assignedLocation } = userData;

    // 1. Check if user already exists
    const existingUser = await this.userRepository.findByPhoneNumber(phoneNumber);
    if (existingUser) {
      throw new Error('User with this phone number already exists.');
    }

    // 2. Hash the password via the port
    const passwordHash = await this.passwordManager.hash(password);

    // 3. Create the Domain Entity
    const user = new User({
      name,
      role,
      phoneNumber,
      passwordHash,
      assignedLocation
    });

    // 4. Persist the entity via the repository port
    const savedUser = await this.userRepository.save(user);

    return savedUser;
  }
}

module.exports = RegisterUser;
