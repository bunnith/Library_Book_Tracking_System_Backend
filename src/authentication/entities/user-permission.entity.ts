// import {
//   Entity,
//   PrimaryGeneratedColumn,
//   Column,
//   ManyToOne,
//   JoinColumn,
//   CreateDateColumn,
// } from 'typeorm';
// import User from '../../users/users.entity';
// // import { Permission } from '../enums/permission.enum';

// @Entity('user_permissions')
// export class UserPermission {
//   @PrimaryGeneratedColumn()
//   id: number;

//   @Column()
//   userId: number;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @Column({
//     type: 'enum',
//     // enum: Permission,
//   })
//   // permission: Permission;
//   @Column({ default: true })
//   isGranted: boolean; // true = granted, false = explicitly denied

//   @CreateDateColumn()
//   createdAt: Date;
// }
