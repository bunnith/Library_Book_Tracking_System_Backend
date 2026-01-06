import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import User from './users.entity';
import { LocalFilesModule } from '../localFiles/localFiles.module';
import { ConfigModule } from '@nestjs/config';
import { DatabaseFilesModule } from '../databaseFiles/databaseFiles.module';
import Address from './address.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Address]),
    DatabaseFilesModule,
    LocalFilesModule,
    ConfigModule,
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
