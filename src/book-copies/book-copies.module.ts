// src/book-copies/book-copies.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookCopiesService } from './book-copies.service';
import { BookCopiesController } from './book-copies.controller';
import { BookCopy } from './entities/book-copy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BookCopy])],
  controllers: [BookCopiesController],
  providers: [BookCopiesService],
  exports: [BookCopiesService],
})
export class BookCopiesModule {}