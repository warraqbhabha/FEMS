const RegisterUser = require('../../../application/use-cases/RegisterUser');
const AuthenticateUser = require('../../../application/use-cases/AuthenticateUser');
const ChangePassword = require('../../../application/use-cases/ChangePassword');

/**
 * Driving Adapter: UserController
 * 
 * Express controller that handles incoming HTTP requests.
 * It injects the necessary Driven Adapters into the Application Use Cases.
 */
class UserController {
  constructor(userRepository, passwordManager, tokenManager) {
    this.userRepository = userRepository;
    this.passwordManager = passwordManager;
    this.tokenManager = tokenManager;
  }

  /**
   * Handles POST /api/users/register
   */
  async register(req, res) {
    try {
      const useCase = new RegisterUser(this.userRepository, this.passwordManager);
      const user = await useCase.execute(req.body);
      
      // Return a response without sensitive data
      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          phoneNumber: user.phoneNumber,
          assignedLocation: user.assignedLocation
        }
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Handles POST /api/users/login
   */
  async login(req, res) {
    try {
      const { phoneNumber, password } = req.body;
      const useCase = new AuthenticateUser(this.userRepository, this.passwordManager, this.tokenManager);
      
      const { token, user } = await useCase.execute(phoneNumber, password);
      
      res.status(200).json({
        message: 'Authentication successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          assignedLocation: user.assignedLocation
        }
      });
    } catch (error) {
      res.status(401).json({ error: error.message });
    }
  }
  /**
   * Handles GET /api/users/me
   * Returns the authenticated user's profile
   */
  async getMe(req, res) {
    try {
      const userId = req.user.id;
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }
      res.status(200).json({
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          phoneNumber: user.phoneNumber,
          assignedLocation: user.assignedLocation
        }
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Handles PATCH /api/users/password
   * Body: { currentPassword, newPassword }
   */
  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      const useCase = new ChangePassword(this.userRepository, this.passwordManager);
      await useCase.execute(userId, currentPassword, newPassword);

      res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Handles GET /api/users/employees
   * Query: ?location=Location
   */
  async getEmployees(req, res) {
    try {
      const location = req.query.location;
      const role = req.user.role;
      const GetEmployeesForManager = require('../../../application/use-cases/GetEmployeesForManager');
      const useCase = new GetEmployeesForManager(this.userRepository);
      
      const employees = await useCase.execute(location, role);
      res.status(200).json({
        employees: employees.map(emp => ({
          id: emp.id,
          name: emp.name,
          assignedLocation: emp.assignedLocation
        }))
      });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }
}

module.exports = UserController;
