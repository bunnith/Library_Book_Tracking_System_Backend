import { Column, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import User from './users.entity';
import { UserPermission } from '../authentication/entities/user-permission.entity';

@Entity()
class User {
  [x: string]: any;
class Address {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column()
  public street: string;

  @Column()
  public city: string;

  @Column()
  public country: string;

  @OneToOne(() => User, (user: User) => user.address)
  public user?: User;
}
  @OneToMany(() => UserPermission, (permission) => permission.user)
  customPermissions: UserPermission[];
}

export default Address;
