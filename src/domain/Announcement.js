/**
 * Domain Entity: Announcement
 *
 * Represents an announcement broadcast in the Farm Employee Management System.
 * This class is completely framework-agnostic.
 */
class Announcement {
  constructor({
    id = null,
    title,
    body,
    postedBy,
    postedByName,
    scope,
    createdAt = null
  }) {
    this.id = id;
    this.title = title;
    this.body = body;
    this.postedBy = postedBy; // User ID
    this.postedByName = postedByName;

    const validScopes = ['All', 'Dera Haqbahu', 'Khuh Khan Muhammad'];
    if (!validScopes.includes(scope)) {
      throw new Error(`Invalid scope. Must be one of: ${validScopes.join(', ')}`);
    }
    this.scope = scope;

    this.createdAt = createdAt;
  }
}

module.exports = Announcement;
