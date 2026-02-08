import { Controller, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import User from '../users/users.entity';
import { Role } from '../authentication/enums/role.enum'; // Correct import path
import * as bcrypt from 'bcrypt';

@Controller('seed')
export class SeedController {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  @Post('admin')
  async seedAdmin() {
    const adminEmail = 'admin@library.com';

    // Check if admin already exists
    const existing = await this.usersRepository.findOne({
      where: { email: adminEmail },
    });

    if (existing) {
      return {
        message: 'Admin user already exists',
        credentials: {
          email: adminEmail,
          note: 'Use your existing password to login',
        },
      };
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const admin = this.usersRepository.create({
      email: adminEmail,
      name: 'System Administrator',
      password: hashedPassword,
      role: Role.ADMIN, // Use Role enum
    });

    await this.usersRepository.save(admin);

    return {
      success: true,
      message: 'Admin user created successfully! 🎉',
      credentials: {
        email: 'admin@library.com',
        password: 'Admin123!',
        role: 'ADMIN',
        note: '⚠️ Please change this password after first login',
      },
    };
  }

  @Post('all')
  async seedAllUsers() {
    const users = [
      {
        email: 'admin@library.com',
        password: 'Admin123!',
        name: 'System Administrator',
        role: Role.ADMIN,
      },
      {
        email: 'staff@library.com',
        password: 'Staff123!',
        name: 'Library Staff',
        role: Role.STAFF,
      },
      {
        email: 'student@library.com',
        password: 'Student123!',
        name: 'John Student',
        role: Role.USER, // Change to USER if you don't have STUDENT
      },
      {
        email: 'user@library.com',
        password: 'User123!',
        name: 'Jane User',
        role: Role.USER,
      },
    ];

    const created: Array<{ email: string; password: string; role: Role }> = [];
    const existing: string[] = [];

    for (const userData of users) {
      const existingUser = await this.usersRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = this.usersRepository.create({
          email: userData.email,
          name: userData.name,
          password: hashedPassword,
          role: userData.role,
        });
        await this.usersRepository.save(user);
        created.push({
          email: userData.email,
          password: userData.password,
          role: userData.role,
        });
      } else {
        existing.push(userData.email);
      }
    }

    return {
      success: true,
      message: '🌱 Database seeding completed!',
      summary: {
        created: created.length,
        alreadyExisted: existing.length,
      },
      credentials: created.length > 0 ? created : 'All users already exist',
      existingUsers: existing.length > 0 ? existing : 'None',
    };
  }

  @Post('reset')
  async resetAndSeed() {
    // ⚠️ DANGER: This deletes ALL users and recreates seed data
    // Only use in development!

    // Delete all users
    await this.usersRepository.delete({});

    // Seed fresh users
    return this.seedAllUsers();
  }
}
