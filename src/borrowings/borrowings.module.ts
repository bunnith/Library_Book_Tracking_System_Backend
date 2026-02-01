// src/borrowings/borrowings.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BorrowingsService } from './borrowings.service';
import { BorrowingsController } from './borrowings.controller';
import { Borrowing } from './entities/borrowing.entity';
import { BookCopiesModule } from '../book-copies/book-copies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Borrowing]),
    BookCopiesModule, // Import to use BookCopiesService
  ],
  controllers: [BorrowingsController],
  providers: [BorrowingsService],
  exports: [BorrowingsService],
})
export class BorrowingsModule {}