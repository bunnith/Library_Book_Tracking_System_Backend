import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import User from './users.entity';
import CreateUserDto from './dto/createUser.dto';
import * as bcrypt from 'bcrypt';
import DatabaseFilesService from '../databaseFiles/databaseFiles.services';
import LocalFilesService from '../localFiles/localFiles.service';
import { Role } from 'src/authentication/enums/role.enum';
import Address from './address.entity';

interface LocalFileDto {
  filename: string;
  path: string;
  mimetype: string;
}

@Injectable()
export class UsersService {
  // updateProfile(id: number, updateProfileDto: UpdateProfileDto) {
  //   throw new Error('Method not implemented.');
  // }
  // updatePassword1(_userId: number, _hashedNewPassword: any) {
  //   throw new Error('Method not implemented.');
  // }
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly databaseFilesService: DatabaseFilesService,
    private localFilesService: LocalFilesService,
  ) {}

  async create(userData: CreateUserDto): Promise<User> {
    const userObject: Partial<User> = {
      email: userData.email,
      name: userData.name,
      password: userData.password,
    };

    if (userData.phoneNumber) {
      userObject.phoneNumber = userData.phoneNumber;
    }

    const newUser = this.usersRepository.create(userObject);
    const savedUser = await this.usersRepository.save(newUser);

    return savedUser;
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
      select: [
        'id',
        'email',
        'name',
        'phoneNumber',
        'role',
        'isEmailConfirmed',
      ],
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

    user.role = newRole;
    await this.usersRepository.save(user);
    return user;
  }

  async updatePassword(userId: number, hashedPassword: string) {
    const user = await this.getById(userId);
    user.password = hashedPassword;
    await this.usersRepository.save(user);
    return user;
  }

  async updateProfile(
    userId: number,
    updateData: {
      name?: string;
      phoneNumber?: string;
      address?: {
        street?: string;
        city?: string;
        country?: string;
      };
    },
  ) {
    const user = await this.getById(userId);

    if (updateData.name !== undefined) {
      user.name = updateData.name;
    }

    if (updateData.phoneNumber !== undefined) {
      user.phoneNumber = updateData.phoneNumber;
    }

    if (updateData.address !== undefined) {
      if (!user.address) {
        user.address = new Address();
      }

      user.address.street = updateData.address.street ?? user.address.street;
      user.address.city = updateData.address.city ?? user.address.city;
      user.address.country = updateData.address.country ?? user.address.country;
    }

    await this.usersRepository.save(user);
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async addAvatar(userId: number, imageBuffer: Buffer, filename: string) {
    const user = await this.getById(userId);
    if (user.avatar) {
      await this.usersRepository.update(userId, {
        ...user,
        avatar: undefined,
      });
      await this.databaseFilesService.deleteFileById(user.avatar.id);
    }
    const avatar = await this.databaseFilesService.uploadDatabaseFile(
      imageBuffer,
      filename,
    );
    await this.usersRepository.update(userId, {
      ...user,
      avatar,
    });
    return avatar;
  }

  async deleteAvatar(userId: number) {
    const user = await this.getById(userId);
    const fileId = user.avatar?.id;
    if (fileId) {
      await this.usersRepository.update(userId, {
        ...user,
        avatar: undefined,
      });
      await this.databaseFilesService.deleteFileById(fileId);
    }
  }

  async addLocalAvatar(userId: number, fileData: LocalFileDto) {
    const user = await this.getById(userId);
    if (user.localAvatar) {
      await this.usersRepository.update(userId, {
        ...user,
        localAvatar: undefined,
      });
      await this.localFilesService.deleteLocalFile(user.localAvatar.id);
    }
    const localAvatar =
      await this.localFilesService.saveLocalFileData(fileData);
    await this.usersRepository.update(userId, {
      ...user,
      localAvatar,
    });
    return localAvatar;
  }

  async deleteLocalAvatar(userId: number) {
    const user = await this.getById(userId);
    const fileId = user.localAvatar?.id;
    if (fileId) {
      await this.usersRepository.update(userId, {
        ...user,
        localAvatar: undefined,
      });
      await this.localFilesService.deleteLocalFile(fileId);
    }
  }

  async setCurrentRefreshToken(refreshToken: string, userId: number) {
    const currentHashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersRepository.update(userId, {
      currentHashedRefreshToken,
    });
  }

  async getUserIfRefreshTokenMatches(refreshToken: string, userId: number) {
    const user = await this.getById(userId);

    // Check if refresh token exists
    if (!user.currentHashedRefreshToken) {
      return null; // or throw UnauthorizedException
    }

    const isRefreshTokenMatching = await bcrypt.compare(
      refreshToken,
      user.currentHashedRefreshToken,
    );

    if (isRefreshTokenMatching) {
      return user;
    }

    return null;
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
      currentHashedRefreshToken: undefined,
    });
  }
}
