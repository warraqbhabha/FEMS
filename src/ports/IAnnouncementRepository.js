/**
 * Port: IAnnouncementRepository
 *
 * Defines the contract for announcement data persistence.
 * Any repository adapter must implement these methods.
 */
class IAnnouncementRepository {
  /**
   * Saves an Announcement entity.
   * @param {import('../../domain/Announcement')} announcement
   * @returns {Promise<import('../../domain/Announcement')>}
   */
  async save(announcement) {
    throw new Error('Method not implemented: save(announcement)');
  }

  /**
   * Finds announcements relevant for a given location, sorted by createdAt desc.
   * For Owner ("All") returns everything. For a specific location returns scope=All
   * OR scope=that location.
   * @param {string} location
   * @param {number} limit
   * @returns {Promise<import('../../domain/Announcement')[]>}
   */
  async findRelevantForLocation(location, limit) {
    throw new Error('Method not implemented: findRelevantForLocation(location, limit)');
  }
}

module.exports = IAnnouncementRepository;
