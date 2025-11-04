const pool = require('../config/database');

class Timestamp {
  static async create(timestampData) {
    const { lesson_id, time_code, title, description, user_id } = timestampData;
    const query = `
      INSERT INTO timestamps (lesson_id, time_code, title, description, user_id) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING *
    `;
    const result = await pool.query(query, [lesson_id, time_code, title, description, user_id]);
    return result.rows[0];
  }

  static async findByLessonId(lessonId) {
    const query = `
      SELECT * FROM timestamps 
      WHERE lesson_id = $1 
      ORDER BY time_code ASC
    `;
    const result = await pool.query(query, [lessonId]);
    return result.rows;
  }

  static async update(id, updates) {
    const { time_code, title, description } = updates;
    const query = `
      UPDATE timestamps 
      SET time_code = $1, title = $2, description = $3 
      WHERE id = $4 
      RETURNING *
    `;
    const result = await pool.query(query, [time_code, title, description, id]);
    return result.rows[0];
  }

  static async delete(id) {
    await pool.query('DELETE FROM timestamps WHERE id = $1', [id]);
  }
}

module.exports = Timestamp;