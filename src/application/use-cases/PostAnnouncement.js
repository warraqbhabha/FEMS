const Announcement = require('../../domain/Announcement');

/**
 * Use Case: PostAnnouncement
 *
 * Orchestrates the creation of a new announcement.
 */
class PostAnnouncement {
  /**
   * @param {import('../../ports/IAnnouncementRepository')} announcementRepository
   * @param {import('../../ports/IUserRepository')} userRepository
   */
  constructor(announcementRepository, userRepository) {
    this.announcementRepository = announcementRepository;
    this.userRepository = userRepository;
  }

  /**
   * Executes the use case.
   * @param {Object} data
   * @param {string} callerId
   * @param {string} callerRole
   * @param {string} callerLocation
   * @returns {Promise<Announcement>}
   */
  async execute(data, callerId, callerRole, callerLocation) {
    // 1. Validate permissions
    if (callerRole !== 'Owner' && callerRole !== 'Manager') {
      throw new Error('Only Owners or Managers can post announcements.');
    }

    // 2. Manager scope rules
    if (callerRole === 'Manager') {
      if (data.scope === 'All') {
        throw new Error('Managers cannot post announcements with scope "All".');
      }
      if (data.scope !== callerLocation) {
        throw new Error('Managers can only post announcements for their assigned location.');
      }
    }

    // 3. Resolve poster name
    const poster = await this.userRepository.findById(callerId);
    if (!poster) {
      throw new Error('Poster not found.');
    }

    // 4. Create domain entity
    const announcement = new Announcement({
      title: data.title,
      body: data.body,
      postedBy: callerId,
      postedByName: poster.name,
      scope: data.scope
    });

    // 5. Persist via the repository port
    return await this.announcementRepository.save(announcement);
  }
}

module.exports = PostAnnouncement;
