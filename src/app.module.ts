// src/app.module.ts
import { Module } from '@nestjs/common';
import { AppController, ProfileController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthenticationModule } from './authentication/authentication.module';
import * as Joi from '@hapi/joi';
import { DatabaseModule } from './database/database.module';
import { EmailConfirmationModule } from './emailConfirmation/emailConfirmation.module';
import { BullModule } from '@nestjs/bull';
import { DatabaseFilesModule } from './databaseFiles/databaseFiles.module';
import { BookCategoriesModule } from './book-categories/book-categories.module';
import { BooksModule } from './books/books.module';
import { ShelfModule } from './shelf/shelf.module';
import { ReadingTablesModule } from './reading-tables/reading-tables.module';
import { BookCopiesModule } from './book-copies/book-copies.module';
import { BorrowingsModule } from './borrowings/borrowings.module';
import { SeedModule } from './seed/seed.module';
import { CommonModule } from './common';
import { ScannerModule } from './scanner/scanner.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION_TIME: Joi.string().required(),
        JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
        JWT_REFRESH_TOKEN_EXPIRATION_TIME: Joi.string().required(),
        JWT_REMEMBER_ME_EXPIRATION_TIME: Joi.string()
          .optional()
          .default('2592000'),
        JWT_REMEMBER_ME_REFRESH_EXPIRATION_TIME: Joi.string()
          .optional()
          .default('2592000'),
        JWT_PASSWORD_RESET_SECRET: Joi.string().required(),
        JWT_PASSWORD_RESET_EXPIRATION_TIME: Joi.string()
          .optional()
          .default('900'),
        PORT: Joi.number(),
        REDIS_HOST: Joi.string().required(),
        REDIS_PORT: Joi.number().required(),
        EMAIL_SERVICE: Joi.string().required(),
        EMAIL_USER: Joi.string().required(),
        EMAIL_PASSWORD: Joi.string().required(),
        JWT_VERIFICATION_TOKEN_SECRET: Joi.string().required(),
        JWT_VERIFICATION_TOKEN_EXPIRATION_TIME: Joi.string().required(),
        EMAIL_CONFIRMATION_URL: Joi.string().required(),
        FRONTEND_URL: Joi.string().required(),
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: +configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'Nith123'),
        database: configService.get<string>('DB_DATABASE', 'LBTS'),
        autoLoadEntities: true,
        synchronize: true, // Disable in production
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: Number(configService.get('REDIS_PORT')),
        },
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    AuthenticationModule,
    DatabaseModule,
    EmailConfirmationModule,
    DatabaseFilesModule,
    BookCategoriesModule,
    BooksModule,
    ShelfModule,
    ReadingTablesModule,
    BookCopiesModule,
    BorrowingsModule,
    SeedModule,     
    CommonModule,
    ScannerModule,
  ],
  controllers: [AppController, ProfileController],
  providers: [AppService],
})
export class AppModule {}