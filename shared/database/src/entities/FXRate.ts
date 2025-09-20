import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('fx_rates')
export class FXRate {
  @PrimaryGeneratedColumn('uuid')
  id: string = '';

  @Column()
  fromCurrency: string = '';

  @Column()
  toCurrency: string = '';

  @Column({ type: 'decimal', precision: 10, scale: 6 })
  rate: number = 0;

  @Column()
  source: string = '';

  @CreateDateColumn()
  timestamp: Date = new Date();
}