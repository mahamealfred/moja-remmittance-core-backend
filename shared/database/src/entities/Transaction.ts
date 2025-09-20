import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from './User';
import { Wallet } from './Wallet';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string = '';

  @Column()
  userId: string = '';

  @ManyToOne(() => User, user => user.transactions)
  user!: User;

  @Column()
  walletId: string = '';

  @ManyToOne(() => Wallet, wallet => wallet.transactions)
  wallet!: Wallet;

  @Column()
  type: 'transfer' | 'deposit' | 'withdrawal' = 'transfer';

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number = 0;

  @Column()
  currency: string = '';

  @Column()
  status: 'pending' | 'completed' | 'failed' = 'pending';

  @Column({ nullable: true })
  receiverId?: string;

  @Column({ nullable: true })
  senderId?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date = new Date();
}