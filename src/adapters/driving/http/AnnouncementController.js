const PostAnnouncement = require('../../../application/use-cases/PostAnnouncement');
const GetAnnouncements = require('../../../application/use-cases/GetAnnouncements');

/**
 * Driving Adapter: AnnouncementController
 *
 * Express controller that handles incoming HTTP requests for Announcements.
 * Assumes `req.user` is populated by an authentication middleware.
 */
class AnnouncementController {
  constructor(announcementRepository, userRepository) {
    this.announcementRepository = announcementRepository;
    this.userRepository = userRepository;
  }

  /**
   * Handles POST /api/announcements
   * Triggered by Manager/Owner
   */
  async create(req, res) {
    try {
      const callerId = req.user.id;
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;

      const useCase = new PostAnnouncement(this.announcementRepository, this.userRepository);
      const announcement = await useCase.execute(req.body, callerId, callerRole, callerLocation);

      res.status(201).json({
        message: 'Announcement posted successfully',
        announcement
      });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * Handles GET /api/announcements
   * Returns announcements relevant to the caller's location
   */
  async list(req, res) {
    try {
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;
      const limit = parseInt(req.query.limit) || 50;

      const useCase = new GetAnnouncements(this.announcementRepository);
      const announcements = await useCase.execute(callerRole, callerLocation, limit);

      res.status(200).json({
        announcements
      });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }
}

module.exports = AnnouncementController;
