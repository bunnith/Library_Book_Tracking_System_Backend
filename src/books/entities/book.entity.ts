import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { BookCategory } from '../../book-categories/entities/book-category.entity';
import { BookCopy } from 'src/book-copies/entities/book-copy.entity';
import { BookStatus } from '../enums/book-status.enum';

@Entity('book')
export class Book {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  public title: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  public author: string;

  @Column({ type: 'varchar', length: 20, nullable: true, unique: true })
  public isbn: string;

  @Column({
    type: 'enum',
    enum: BookStatus,
    default: BookStatus.ACTIVE,
  })
  status: BookStatus;

  @Column({ name: 'category_id', nullable: true })
  public category_id: number;

  @ManyToOne(() => BookCategory, (category) => category.books, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  public category: BookCategory;

  @OneToMany(() => BookCopy, (copy) => copy.book)
  public copies: BookCopy[];

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;
}

export default Book;
