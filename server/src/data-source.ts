import 'dotenv/config';
import { DataSource } from 'typeorm';

// Used only by the TypeORM CLI (generate/run migrations), not by the app
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [import.meta.dirname + '/**/*.entity.js'],
  migrations: [import.meta.dirname + '/migrations/*.js'],
});
