import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import User from './users.entity';
import CreateUserDto from './dto/createUser.dto';
import * as bcrypt from 'bcrypt';
import DatabaseFilesService from '../databaseFiles/databaseFiles.services';
import LocalFilesService from '../localFiles/localFiles.service';
import { Role } from 'src/authentication/enums/role.enum';

interface LocalFileDto {
  filename: string;
  path: string;
  mimetype: string;
}

@Injectable()
export class UsersService {
  updatePassword1(_userId: number, _hashedNewPassword: any) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly databaseFilesService: DatabaseFilesService,
    private localFilesService: LocalFilesService,
  ) {}

  async create(userData: CreateUserDto) {
    const newUser = this.usersRepository.create(userData);
    await this.usersRepository.save(newUser);
    return newUser;
  }

  async getByEmail(email: string) {
    const user = await this.usersRepository.findOneBy({ email });
    if (user) {
      return user;
    }
    throw new HttpException(
      'User with this email does not exist',
      HttpStatus.NOT_FOUND,
    );
  }

  async getByIds(ids: number[]) {
    return this.usersRepository.find({
      where: { id: In(ids) },
    });
  }

  async getById(id: number) {
    const user = await this.usersRepository.findOneBy({ id });
    if (user) {
      return user;
    }
    throw new HttpException(
      'User with this id does not exist',
      HttpStatus.NOT_FOUND,
    );
  }

  async getAllUsers() {
    return this.usersRepository.find({
      select: ['id', 'email', 'name', 'role', 'isEmailConfirmed'],
    });
  }

  async updateUserRole(userId: number, newRole: Role) {
    const user = await this.getById(userId);

    // Check if we're trying to remove admin role from a user who is currently admin
    if (user.role === Role.ADMIN && newRole !== Role.ADMIN) {
      // Check if this is the last admin
      const adminCount = await this.usersRepository.count({
        where: { role: Role.ADMIN },
      });

      if (adminCount <= 1) {
        throw new HttpException(
          'Cannot remove the last admin',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    await this.usersRepository.update(userId, { role: newRole });
    return this.getById(userId);
  }

  async updatePassword(userId: number, hashedNewPassword: string) {
    await this.usersRepository.update(userId, {
      password: hashedNewPassword,
    });
    return this.getById(userId);
  }

  async addAvatar(userId: number, fileData: LocalFileDto) {
    const avatar = await this.localFilesService.saveLocalFileData(fileData);
    await this.usersRepository.update(userId, {
      avatarId: avatar.id,
    });
  }

  async setCurrentRefreshToken(refreshToken: string, userId: number) {
    const currentHashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersRepository.update(userId, {
      currentHashedRefreshToken,
    });
  }

  async getUserIfRefreshTokenMatches(refreshToken: string, userId: number) {
    const user = await this.getById(userId);

    if (!user.currentHashedRefreshToken) {
      return undefined;
    }

    const isRefreshTokenMatching = await bcrypt.compare(
      refreshToken,
      user.currentHashedRefreshToken,
    );

    if (isRefreshTokenMatching) {
      return user;
    }
  }

  async markEmailAsConfirmed(email: string) {
    return this.usersRepository.update(
      { email },
      {
        isEmailConfirmed: true,
      },
    );
  }

  markPhoneNumberAsConfirmed(userId: number) {
    return this.usersRepository.update(
      { id: userId },
      {
        isPhoneNumberConfirmed: true,
      },
    );
  }

  async removeRefreshToken(userId: number) {
    return this.usersRepository.update(userId, {
      currentHashedRefreshToken: '',
    });
  }
}
