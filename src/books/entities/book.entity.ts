import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookCategory } from '../../book-categories/entities/book-category.entity';

@Entity('book')
export class Book {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  public title: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  public author: string;

  @Column({ type: 'numeric', nullable: true })
  public isbn: string;

  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  public barcode: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  public shelf: string;

  @Column({ type: 'numeric', nullable: false, default: 0 })
  public stock: number;

  @Column({ type: 'boolean', nullable: false, default: true })
  public status: boolean;

  @Column({ name: 'category_id', nullable: true })
  public category_id: number;

  @ManyToOne(() => BookCategory, (category) => category.books, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  public category: BookCategory;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;
}

export default Book;
