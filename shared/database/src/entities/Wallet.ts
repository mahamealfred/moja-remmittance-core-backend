import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { Transaction } from './Transaction';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string = '';

  @Column()
  userId: string = '';

  @ManyToOne(() => User, user => user.wallets)
  user!: User;

  @Column()
  currency: string = '';

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: number = 0;

  @Column({ default: true })
  isActive: boolean = true;

  @OneToMany(() => Transaction, transaction => transaction.wallet)
  transactions: Transaction[] = [];

  @CreateDateColumn()
  createdAt: Date = new Date();

  @UpdateDateColumn()
  updatedAt: Date = new Date();
}