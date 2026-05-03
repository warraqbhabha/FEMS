const IUserRepository = require('../../../ports/IUserRepository');
const UserModel = require('./UserSchema');
const User = require('../../../domain/User');

/**
 * Driven Adapter: UserRepository
 * 
 * Implements the IUserRepository port using Mongoose.
 * Maps between the Mongoose document and the pure Domain Entity.
 */
class UserRepository extends IUserRepository {
  
  /**
   * Helper method to map a Mongoose document to a Domain User entity.
   * @param {Object} doc The Mongoose document.
   * @returns {User} The domain User entity.
   */
  _toDomain(doc) {
    if (!doc) return null;
    return new User({
      id: doc._id.toString(),
      name: doc.name,
      role: doc.role,
      phoneNumber: doc.phoneNumber,
      passwordHash: doc.passwordHash,
      assignedLocation: doc.assignedLocation
    });
  }

  async save(userDomainEntity) {
    // If the entity doesn't have an ID, create a new document
    if (!userDomainEntity.id) {
      const newUserDoc = new UserModel({
        name: userDomainEntity.name,
        role: userDomainEntity.role,
        phoneNumber: userDomainEntity.phoneNumber,
        passwordHash: userDomainEntity.passwordHash,
        assignedLocation: userDomainEntity.assignedLocation
      });
      const savedDoc = await newUserDoc.save();
      return this._toDomain(savedDoc);
    }

    // Otherwise, update the existing document
    const updatedDoc = await UserModel.findByIdAndUpdate(
      userDomainEntity.id,
      {
        name: userDomainEntity.name,
        role: userDomainEntity.role,
        phoneNumber: userDomainEntity.phoneNumber,
        passwordHash: userDomainEntity.passwordHash,
        assignedLocation: userDomainEntity.assignedLocation
      },
      { new: true }
    );
    
    return this._toDomain(updatedDoc);
  }

  async findByPhoneNumber(phoneNumber) {
    const doc = await UserModel.findOne({ phoneNumber });
    return this._toDomain(doc);
  }

  async findById(id) {
    const doc = await UserModel.findById(id);
    return this._toDomain(doc);
  }
  async findEmployeesByLocation(location) {
    const docs = await UserModel.find({ role: 'Employee', assignedLocation: location }).lean();
    return docs.map(doc => new User({
      id: doc._id.toString(),
      name: doc.name,
      role: doc.role,
      phoneNumber: doc.phoneNumber,
      passwordHash: doc.passwordHash,
      assignedLocation: doc.assignedLocation
    }));
  }
}

module.exports = UserRepository;
