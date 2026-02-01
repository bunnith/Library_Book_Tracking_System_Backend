// src/borrowings/borrowings.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, LessThan } from 'typeorm';
import { Borrowing, BorrowingStatus } from './entities/borrowing.entity';
import { CreateBorrowingDto } from './dto/create-borrowing.dto';
import { BorrowByBarcodeDto } from './dto/borrow-by-barcode.dto';
import { ReturnBookDto } from './dto/return-book.dto';
import { BorrowingResponseDto } from './dto/borrowing-response.dto';
import { BookCopiesService } from '../book-copies/book-copies.service';
import { BookCopyStatus } from '../book-copies/entities/book-copy.entity';

@Injectable()
export class BorrowingsService {
  constructor(
    @InjectRepository(Borrowing)
    private readonly borrowingRepository: Repository<Borrowing>,
    private readonly bookCopiesService: BookCopiesService,
  ) {}

  async create(createDto: CreateBorrowingDto): Promise<Borrowing> {
    // Check if book copy exists and is available
    const bookCopy = await this.bookCopiesService.findOne(createDto.bookCopyId);

    if (bookCopy.status !== BookCopyStatus.AVAILABLE && 
        bookCopy.status !== BookCopyStatus.IN_LIBRARY) {
      throw new BadRequestException('Book is not available for borrowing');
    }

    // Check if there's an active borrowing for this book copy
    const activeBorrowing = await this.borrowingRepository.findOne({
      where: {
        bookCopyId: createDto.bookCopyId,
        status: BorrowingStatus.ACTIVE,
      },
    });

    if (activeBorrowing) {
      throw new BadRequestException('This book is already borrowed');
    }

    // Calculate due date
    const borrowDays = createDto.borrowDays || 14;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowDays);

    // Create borrowing
    const borrowing = this.borrowingRepository.create({
      bookCopyId: createDto.bookCopyId,
      userId: createDto.userId,
      borrowedAt: new Date(),
      dueDate,
      status: BorrowingStatus.ACTIVE,
      notes: createDto.notes,
    });

    const saved = await this.borrowingRepository.save(borrowing);

    // Update book copy status
    await this.bookCopiesService.markAsBorrowed(createDto.bookCopyId);

    return saved;
  }

  async borrowByBarcode(dto: BorrowByBarcodeDto): Promise<Borrowing> {
    const bookCopy = await this.bookCopiesService.findByBarcode(dto.barcode);

    return this.create({
      bookCopyId: bookCopy.id,
      userId: dto.userId,
      borrowDays: dto.borrowDays,
      notes: dto.notes,
    });
  }

  async findAll(): Promise<Borrowing[]> {
    return await this.borrowingRepository.find({
      relations: ['bookCopy', 'bookCopy.book', 'user'],
      order: { borrowedAt: 'DESC' },
    });
  }

  async findActive(): Promise<Borrowing[]> {
    return await this.borrowingRepository.find({
      where: { status: BorrowingStatus.ACTIVE },
      relations: ['bookCopy', 'bookCopy.book', 'user'],
      order: { dueDate: 'ASC' },
    });
  }

  async findOverdue(): Promise<Borrowing[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueBorrowings = await this.borrowingRepository.find({
      where: {
        status: BorrowingStatus.ACTIVE,
        dueDate: LessThan(today),
      },
      relations: ['bookCopy', 'bookCopy.book', 'user'],
      order: { dueDate: 'ASC' },
    });

    // Update status to overdue
    for (const borrowing of overdueBorrowings) {
      if (borrowing.status === BorrowingStatus.ACTIVE) {
        borrowing.status = BorrowingStatus.OVERDUE;
        await this.borrowingRepository.save(borrowing);
      }
    }

    return overdueBorrowings;
  }

  async findByUser(userId: string): Promise<Borrowing[]> {
    return await this.borrowingRepository.find({
      where: { userId },
      relations: ['bookCopy', 'bookCopy.book'],
      order: { borrowedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Borrowing> {
    const borrowing = await this.borrowingRepository.findOne({
      where: { id },
      relations: ['bookCopy', 'bookCopy.book', 'user'],
    });

    if (!borrowing) {
      throw new NotFoundException(`Borrowing with ID ${id} not found`);
    }

    return borrowing;
  }

  async returnBook(id: string, returnDto: ReturnBookDto): Promise<Borrowing> {
    const borrowing = await this.findOne(id);

    if (borrowing.status === BorrowingStatus.RETURNED) {
      throw new BadRequestException('This book has already been returned');
    }

    // Update borrowing
    borrowing.returnedAt = new Date();
    borrowing.status = BorrowingStatus.RETURNED;
    borrowing.returnedToShelfId = returnDto.shelfId;

    const saved = await this.borrowingRepository.save(borrowing);

    // Update book copy location
    await this.bookCopiesService.markAsReturned(
      borrowing.bookCopyId,
      returnDto.shelfId,
    );

    return saved;
  }

  async returnByBarcode(barcode: string, returnDto: ReturnBookDto): Promise<Borrowing> {
    const bookCopy = await this.bookCopiesService.findByBarcode(barcode);

    const activeBorrowing = await this.borrowingRepository.findOne({
      where: {
        bookCopyId: bookCopy.id,
        returnedAt: IsNull(),
      },
      relations: ['bookCopy', 'bookCopy.book', 'user'],
    });

    if (!activeBorrowing) {
      throw new NotFoundException('No active borrowing found for this book');
    }

    return this.returnBook(activeBorrowing.id, returnDto);
  }

  async extendDueDate(id: string, additionalDays: number): Promise<Borrowing> {
    const borrowing = await this.findOne(id);

    if (borrowing.status === BorrowingStatus.RETURNED) {
      throw new BadRequestException('Cannot extend a returned book');
    }

    const newDueDate = new Date(borrowing.dueDate);
    newDueDate.setDate(newDueDate.getDate() + additionalDays);

    borrowing.dueDate = newDueDate;

    // Reset to active if it was overdue
    if (borrowing.status === BorrowingStatus.OVERDUE) {
      borrowing.status = BorrowingStatus.ACTIVE;
    }

    return await this.borrowingRepository.save(borrowing);
  }

  async getBorrowingWithDetails(id: string): Promise<BorrowingResponseDto> {
    const borrowing = await this.findOne(id);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(borrowing.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const daysUntilDue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      id: borrowing.id,
      bookCopyId: borrowing.bookCopyId,
      userId: borrowing.userId,
      borrowedAt: borrowing.borrowedAt,
      dueDate: borrowing.dueDate,
      returnedAt: borrowing.returnedAt,
      status: borrowing.status,
      returnedToShelfId: borrowing.returnedToShelfId,
      notes: borrowing.notes,
      createdAt: borrowing.createdAt,
      bookCopy: borrowing.bookCopy ? {
        id: borrowing.bookCopy.id,
        barcode: borrowing.bookCopy.barcode,
        book: {
          title: borrowing.bookCopy.book.title,
          author: borrowing.bookCopy.book.author,
          isbn: borrowing.bookCopy.book.isbn,
        },
      } : undefined,
      user: borrowing.user ? {
        id: String(borrowing.user.id),
        fullName: borrowing.user.name,
        email: borrowing.user.email,
      } : undefined,
      daysUntilDue,
      isOverdue: daysUntilDue < 0,
    };
  }
}