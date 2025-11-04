const { Pool } = require('pg');

// Используй свое системное имя пользователя
const pool = new Pool({
  user: 'artem', // замени на результат команды whoami
  host: 'localhost',
  database: 'ege_platform', 
  password: '', // обычно пустой пароль в macOS
  port: 5432,
});

async function initDatabase() {
  try {
    console.log('🔄 Инициализация базы данных...');

    const initSQL = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS folders (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        user_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        video_url VARCHAR(500),
        file_path VARCHAR(500),
        folder_id INTEGER REFERENCES folders(id),
        user_id INTEGER REFERENCES users(id),
        duration INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS timestamps (
        id SERIAL PRIMARY KEY,
        lesson_id INTEGER REFERENCES lessons(id),
        time_code INTEGER NOT NULL,
        title VARCHAR(500) NOT NULL,
        description TEXT,
        user_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        timestamp_id INTEGER REFERENCES timestamps(id),
        user_id INTEGER REFERENCES users(id),
        text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await pool.query(initSQL);
    console.log('✅ База данных инициализирована!');
    
  } catch (error) {
    console.error('❌ Ошибка инициализации БД:', error);
  } finally {
    await pool.end();
  }
}

initDatabase();