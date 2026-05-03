const IAnnouncementRepository = require('../../../ports/IAnnouncementRepository');
const AnnouncementModel = require('./AnnouncementSchema');
const Announcement = require('../../../domain/Announcement');

/**
 * Driven Adapter: AnnouncementRepository
 *
 * Implements the IAnnouncementRepository port using Mongoose.
 * Maps between the Mongoose document and the pure Domain Entity.
 */
class AnnouncementRepository extends IAnnouncementRepository {

  /**
   * Helper method to map a Mongoose document to a Domain Announcement entity.
   * @param {Object} doc The Mongoose document.
   * @returns {Announcement} The domain Announcement entity.
   */
  _toDomain(doc) {
    if (!doc) return null;
    return new Announcement({
      id: doc._id.toString(),
      title: doc.title,
      body: doc.body,
      postedBy: doc.postedBy,
      postedByName: doc.postedByName,
      scope: doc.scope,
      createdAt: doc.createdAt
    });
  }

  async save(announcementDomainEntity) {
    if (!announcementDomainEntity.id) {
      const newDoc = new AnnouncementModel({
        title: announcementDomainEntity.title,
        body: announcementDomainEntity.body,
        postedBy: announcementDomainEntity.postedBy,
        postedByName: announcementDomainEntity.postedByName,
        scope: announcementDomainEntity.scope
      });
      const savedDoc = await newDoc.save();
      return this._toDomain(savedDoc);
    }

    const updatedDoc = await AnnouncementModel.findByIdAndUpdate(
      announcementDomainEntity.id,
      {
        title: announcementDomainEntity.title,
        body: announcementDomainEntity.body,
        postedBy: announcementDomainEntity.postedBy,
        postedByName: announcementDomainEntity.postedByName,
        scope: announcementDomainEntity.scope
      },
      { new: true }
    );

    return this._toDomain(updatedDoc);
  }

  async findRelevantForLocation(location, limit = 50) {
    const query = (!location || location === 'All')
      ? {}
      : { scope: { $in: ['All', location] } };

    const docs = await AnnouncementModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit);

    return docs.map(doc => this._toDomain(doc));
  }
}

module.exports = AnnouncementRepository;
