const pool = require('../config/database');

class Lesson {
  static async create(lessonData) {
    const { title, video_url, file_path, folder_id, user_id, duration } = lessonData;
    const query = `
      INSERT INTO lessons (title, video_url, file_path, folder_id, user_id, duration) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING *
    `;
    const result = await pool.query(query, [title, video_url, file_path, folder_id, user_id, duration]);
    return result.rows[0];
  }

  static async findByFolderId(folderId) {
    const query = `
      SELECT * FROM lessons 
      WHERE folder_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [folderId]);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM lessons WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async update(id, updates) {
    const { title, duration } = updates;
    const query = `
      UPDATE lessons 
      SET title = $1, duration = $2 
      WHERE id = $3 
      RETURNING *
    `;
    const result = await pool.query(query, [title, duration, id]);
    return result.rows[0];
  }

  static async delete(id) {
    await pool.query('DELETE FROM lessons WHERE id = $1', [id]);
  }
}

module.exports = Lesson;