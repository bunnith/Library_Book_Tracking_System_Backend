// import {
//   Column,
//   Entity,
//   PrimaryGeneratedColumn,
//   ManyToOne,
//   JoinColumn,
//   CreateDateColumn,
// } from 'typeorm';
// import { BookCopy } from '../book-copies/book-copy.entity';
// import { Location } from '../locations/location.entity';

// @Entity('book_movements')
// export class BookMovement {
//   @PrimaryGeneratedColumn('increment')
//   public movement_id: number;

//   @Column({ type: 'varchar', length: 30, nullable: false })
//   public copy_id: string;

//   @ManyToOne(() => BookCopy, (bookCopy) => bookCopy.movements, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'copy_id' })
//   public bookCopy: BookCopy;

//   @Column({ type: 'int', nullable: true })
//   public from_location_id: number;

//   @ManyToOne(() => Location, {
//     onDelete: 'SET NULL',
//   })
//   @JoinColumn({ name: 'from_location_id' })
//   public fromLocation: Location;

//   @Column({ type: 'int', nullable: true })
//   public to_location_id: number;

//   @ManyToOne(() => Location, {
//     onDelete: 'SET NULL',
//   })
//   @JoinColumn({ name: 'to_location_id' })
//   public toLocation: Location;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   public moved_by: string; // User ID or name

//   @Column({ type: 'varchar', length: 20, nullable: false })
//   public movement_type: string; // 'scan', 'relocation', 'borrow', 'return'

//   @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
//   public movement_time: Date;

//   @CreateDateColumn()
//   public created_at: Date;
// }
