import Book from 'src/books/entities/book.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Unique,
  ManyToOne,
} from 'typeorm';
import { CopyStatus } from '../enums/copy-status.enum';

@Entity('book_copies')
@Unique(['barcode'])
export class BookCopy {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  barcode: string;

  @ManyToOne(() => Book, (book) => book.copies, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @Column({ name: 'book_id' })
  book_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  call_number: string | null;

  @Column({
    type: 'enum',
    enum: CopyStatus,
    default: CopyStatus.AVAILABLE,
  })
  status: CopyStatus;

  @Column({ type: 'timestamp', nullable: true })
  acquisition_date: Date | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
