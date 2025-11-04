const pool = require('../config/database');

class Folder {
  static async create(name, userId) {
    const query = `
      INSERT INTO folders (name, user_id) 
      VALUES ($1, $2) 
      RETURNING *
    `;
    const result = await pool.query(query, [name, userId]);
    return result.rows[0];
  }

  static async findByUserId(userId) {
    const query = 'SELECT * FROM folders WHERE user_id = $1 ORDER BY created_at DESC';
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM folders WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async delete(id, userId) {
    const query = 'DELETE FROM folders WHERE id = $1 AND user_id = $2';
    await pool.query(query, [id, userId]);
  }
}

module.exports = Folder;