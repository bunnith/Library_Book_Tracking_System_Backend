// src/tables/entities/table.entity.ts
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

@Entity('reading-tables')
export class ReadingTables{
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'shelf_id' })
  shelfId: string;

  @Column({ type: 'varchar', length: 50, unique: true, name: 'table_code' })
  tableCode: string;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'qr_code' })
  qrCode: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne('Shelf', 'tables', {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'shelf_id' })
  shelf: any;

  // Uncomment when BookCopy entity is created
  // @OneToMany(() => BookCopy, (bookCopy) => bookCopy.table)
  // bookCopies: BookCopy[];
}