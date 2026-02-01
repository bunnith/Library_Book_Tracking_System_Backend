// src/book-copies/entities/book-copy.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Book } from '../../books/entities/book.entity';
import { Shelf } from '../../shelf/entities/shelf.entity';
import { ReadingTables } from '../../reading-tables/entities/reading-tables.entity';

export enum BookCopyStatus {
  AVAILABLE = 'available', // On shelf, ready to borrow
  IN_LIBRARY = 'in_library', // Being read at a table
  BORROWED = 'borrowed', // Checked out, taken home
  LOST = 'lost', // Missing/lost
  DAMAGED = 'damaged', // Damaged, needs repair
}

@Entity('book_copies')
export class BookCopy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'book_id' })
  bookId: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  barcode: string;

  // Current location - only ONE of these should be set at a time
  @Column({ type: 'uuid', nullable: true, name: 'current_shelf_id' })
  currentShelfId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'current_table_id' })
  currentTableId: string | null;

  @Column({
    type: 'enum',
    enum: BookCopyStatus,
    default: BookCopyStatus.AVAILABLE,
  })
  status: BookCopyStatus;

  @Column({ type: 'text', nullable: true })
  notes: string; // Any notes about this copy

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Book, { eager: true })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @ManyToOne(() => Shelf, { nullable: true })
  @JoinColumn({ name: 'current_shelf_id' })
  currentShelf: Shelf | null;

  @ManyToOne(() => ReadingTables, { nullable: true })
  @JoinColumn({ name: 'current_table_id' })
  currentTable: ReadingTables | null;
}