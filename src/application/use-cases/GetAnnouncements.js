/**
 * Use Case: GetAnnouncements
 *
 * Retrieves announcements relevant for the caller.
 */
class GetAnnouncements {
  /**
   * @param {import('../../ports/IAnnouncementRepository')} announcementRepository
   */
  constructor(announcementRepository) {
    this.announcementRepository = announcementRepository;
  }

  /**
   * Executes the use case.
   * @param {string} callerRole
   * @param {string} callerLocation
   * @param {number} limit
   * @returns {Promise<import('../../domain/Announcement')[]>}
   */
  async execute(callerRole, callerLocation, limit = 50) {
    if (callerRole !== 'Owner' && callerRole !== 'Manager' && callerRole !== 'Employee') {
      throw new Error('Unauthorized role to view announcements.');
    }

    // Owner sees everything; Manager/Employee see All + their location
    const targetLocation = callerRole === 'Owner' ? null : callerLocation;

    return await this.announcementRepository.findRelevantForLocation(targetLocation, limit);
  }
}

module.exports = GetAnnouncements;
