import { DataSource } from 'typeorm';
import { User } from './entities/User';
import { Wallet } from './entities/Wallet';
import { Transaction } from './entities/Transaction';
import { FXRate } from './entities/FXRate';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'mahame',
  password: process.env.DB_PASSWORD || 'Mahame@2026',
  database: process.env.DB_NAME || 'moja_remittance',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Wallet, Transaction, FXRate],
  migrations: ['src/migrations/*.ts'],
  subscribers: [],
});

// Entities
export { User, Wallet, Transaction, FXRate };