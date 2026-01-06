import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class PasswordResetOtp {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column()
  public email: string;

  @Column()
  public otp: string;

  @Column({ default: false })
  public isUsed: boolean;

  @CreateDateColumn()
  public createdAt: Date;

  @Column()
  public expiresAt: Date;

  @Column({ default: 0 })
  public failedAttempts: number;
}

export default PasswordResetOtp;
