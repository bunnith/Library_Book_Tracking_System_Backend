// src/borrowings/entities/borrowing.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BookCopy } from '../../book-copies/entities/book-copy.entity';
import User from '../../users/users.entity';

export enum BorrowingStatus {
  ACTIVE = 'active', // Currently borrowed
  RETURNED = 'returned', // Returned on time
  OVERDUE = 'overdue', // Past due date, not returned
}

@Entity('borrowings')
export class Borrowing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'book_copy_id' })
  bookCopyId: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'timestamp', name: 'borrowed_at' })
  borrowedAt: Date;

  @Column({ type: 'date', name: 'due_date' })
  dueDate: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'returned_at' })
  returnedAt: Date | null;

  @Column({
    type: 'enum',
    enum: BorrowingStatus,
    default: BorrowingStatus.ACTIVE,
  })
  status: BorrowingStatus;

  @Column({ type: 'uuid', nullable: true, name: 'returned_to_shelf_id' })
  returnedToShelfId: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => BookCopy, { eager: true })
  @JoinColumn({ name: 'book_copy_id' })
  bookCopy: BookCopy;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;
}