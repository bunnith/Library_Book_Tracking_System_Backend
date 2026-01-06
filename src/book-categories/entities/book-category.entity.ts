import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Book } from '../../books/entities/book.entity';

@Entity('book_categories')
export class BookCategory {
  @PrimaryGeneratedColumn()
  public category_id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  public categoryname: string;

  @Column({ type: 'text', nullable: true })
  public description: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    default: 'preset',
  })
  public iconType: 'preset' | 'custom';

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    default: 'book',
  })
  public iconValue: string;

  @OneToMany(() => Book, (book) => book.category)
  public books: Book[];

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;
}
export default BookCategory;
