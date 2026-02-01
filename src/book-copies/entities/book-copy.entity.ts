import Book from 'src/books/entities/book.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  JoinColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Unique,
  ManyToOne,
} from 'typeorm';
// import { JoinColumn } from 'typeorm/browser';

@Entity('book_copies')
@Unique(['barcode'])
export class BookCopy {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column({ type: 'varchar', length: 255, unique: true, nullable: false })
  public barcode: string;

  @ManyToOne(() => Book, (book) => book.copies, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @Column({ name: 'location_id', nullable: false })
  public location_id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  public call_number: string;

  @Column({ type: 'numeric', nullable: false, default: 0 })
  public stock: number;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    default: 'available',
  })
  public status: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;
  book_id: number;
}

export default BookCopy;
