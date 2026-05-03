/**
 * Domain Entity: User
 * 
 * Represents a user in the Farm Employee Management System.
 * This class is completely framework-agnostic. It contains only business data
 * and pure business logic.
 */
class User {
  constructor({ id = null, name, role, phoneNumber, passwordHash, assignedLocation }) {
    this.id = id;
    this.name = name;
    
    // Ensure role is valid according to business rules
    const validRoles = ['Owner', 'Manager', 'Employee'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }
    this.role = role;
    
    this.phoneNumber = phoneNumber;
    this.passwordHash = passwordHash;
    this.assignedLocation = assignedLocation; // e.g., 'Dera Haqbahu', 'Khuh Khan Muhammad', or 'All'
  }

  /**
   * Domain method to check if the user has management privileges.
   * @returns {boolean} True if the user is an Owner or Manager.
   */
  hasManagementPrivileges() {
    return this.role === 'Owner' || this.role === 'Manager';
  }
}

module.exports = User;
