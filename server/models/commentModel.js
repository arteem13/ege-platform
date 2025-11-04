const pool = require('../config/database');

class Comment {
  static async create(commentData) {
    const { timestamp_id, user_id, text } = commentData;
    const query = `
      INSERT INTO comments (timestamp_id, user_id, text) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    const result = await pool.query(query, [timestamp_id, user_id, text]);
    return result.rows[0];
  }

  static async findByTimestampId(timestampId) {
    const query = `
      SELECT c.*, u.name as user_name 
      FROM comments c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.timestamp_id = $1 
      ORDER BY c.created_at ASC
    `;
    const result = await pool.query(query, [timestampId]);
    return result.rows;
  }

  static async delete(id, userId) {
    await pool.query('DELETE FROM comments WHERE id = $1 AND user_id = $2', [id, userId]);
  }
}

module.exports = Comment;