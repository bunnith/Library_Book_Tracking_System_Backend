// src/shelf/entities/shelf.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('shelves')
export class Shelf {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true, name: 'shelf_code' })
  shelfCode: string;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'qr_code' })
  qrCode: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  section: string; // e.g., "Fiction", "Science", "History"

  @Column({ type: 'varchar', length: 10, nullable: true, name: 'row_number' })
  rowNumber: string; // e.g., "A", "B", "C"

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  // Uncomment when BookCopy entity is created
  // @OneToMany(() => BookCopy, (bookCopy) => bookCopy.currentShelf)
  // currentBooks: BookCopy[];
}