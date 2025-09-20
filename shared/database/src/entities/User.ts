
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Wallet } from './Wallet';
import { Transaction } from './Transaction';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string = '';

  @Column({ unique: true })
  email: string = '';

  @Column({ nullable: true, unique: true })
  phoneNumber?: string;

  @Column({ select: false })
  passwordHash: string = '';

  @Column({ default: false })
  isVerified: boolean = false;

  @Column({ default: 'user' })
  role: string = 'user';

  @Column({ type: 'jsonb', nullable: true })
  kycData?: {
    status: 'pending' | 'verified' | 'rejected';
    documentType: string;
    documentId: string;
    verifiedAt: Date;
  };

  @Column({ default: true })
  isActive: boolean = true;

  @OneToMany(() => Wallet, wallet => wallet.user)
  wallets: Wallet[] = [];

  @OneToMany(() => Transaction, transaction => transaction.user)
  transactions: Transaction[] = [];

  @CreateDateColumn()
  createdAt: Date = new Date();

  @UpdateDateColumn()
  updatedAt: Date = new Date();
}