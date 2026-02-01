// src/book-copies/book-copies.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookCopy, BookCopyStatus } from './entities/book-copy.entity';
import { CreateBookCopyDto } from './dto/create-book-copy.dto';
import { UpdateBookCopyDto } from './dto/update-book-copy.dto';
import { MoveToShelfDto } from './dto/move-to-shelf.dto';
import { MoveToTableDto } from './dto/move-to-table.dto';
import { BookCopyResponseDto } from './dto/book-copy-response.dto';

@Injectable()
export class BookCopiesService {
  constructor(
    @InjectRepository(BookCopy)
    private readonly bookCopyRepository: Repository<BookCopy>,
  ) {}

  async create(createDto: CreateBookCopyDto): Promise<BookCopy> {
    // Check if barcode already exists
    const existing = await this.bookCopyRepository.findOne({
      where: { barcode: createDto.barcode },
    });

    if (existing) {
      throw new ConflictException('Barcode already exists');
    }

    const bookCopy = this.bookCopyRepository.create({
      ...createDto,
      status: BookCopyStatus.AVAILABLE,
      currentTableId: null,
    });

    return await this.bookCopyRepository.save(bookCopy);
  }

  async findAll(): Promise<BookCopy[]> {
    return await this.bookCopyRepository.find({
      relations: ['book', 'currentShelf', 'currentTable'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByBook(bookId: string): Promise<BookCopy[]> {
    return await this.bookCopyRepository.find({
      where: { bookId },
      relations: ['currentShelf', 'currentTable'],
      order: { barcode: 'ASC' },
    });
  }

  async findByStatus(status: BookCopyStatus): Promise<BookCopy[]> {
    return await this.bookCopyRepository.find({
      where: { status },
      relations: ['book', 'currentShelf', 'currentTable'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<BookCopy> {
    const bookCopy = await this.bookCopyRepository.findOne({
      where: { id },
      relations: ['book', 'currentShelf', 'currentTable'],
    });

    if (!bookCopy) {
      throw new NotFoundException(`Book copy with ID ${id} not found`);
    }

    return bookCopy;
  }

  async findByBarcode(barcode: string): Promise<BookCopy> {
    const bookCopy = await this.bookCopyRepository.findOne({
      where: { barcode },
      relations: ['book', 'currentShelf', 'currentTable'],
    });

    if (!bookCopy) {
      throw new NotFoundException(`Book copy with barcode ${barcode} not found`);
    }

    return bookCopy;
  }

  async update(id: string, updateDto: UpdateBookCopyDto): Promise<BookCopy> {
    const bookCopy = await this.findOne(id);
    Object.assign(bookCopy, updateDto);
    return await this.bookCopyRepository.save(bookCopy);
  }

  async remove(id: string): Promise<void> {
    const bookCopy = await this.findOne(id);

    if (bookCopy.status === BookCopyStatus.BORROWED) {
      throw new ConflictException('Cannot delete a book copy that is currently borrowed');
    }

    await this.bookCopyRepository.remove(bookCopy);
  }

  // Location tracking methods
  async moveToShelf(barcode: string, moveDto: MoveToShelfDto): Promise<BookCopy> {
    const bookCopy = await this.findByBarcode(barcode);

    if (bookCopy.status === BookCopyStatus.BORROWED) {
      throw new BadRequestException('Cannot move a borrowed book. Return it first.');
    }

    bookCopy.currentShelfId = moveDto.shelfId;
    bookCopy.currentTableId = null;
    bookCopy.status = BookCopyStatus.AVAILABLE;

    return await this.bookCopyRepository.save(bookCopy);
  }

  async moveToTable(barcode: string, moveDto: MoveToTableDto): Promise<BookCopy> {
    const bookCopy = await this.findByBarcode(barcode);

    if (bookCopy.status === BookCopyStatus.BORROWED) {
      throw new BadRequestException('This book is currently borrowed');
    }

    bookCopy.currentTableId = moveDto.tableId;
    bookCopy.currentShelfId = null;
    bookCopy.status = BookCopyStatus.IN_LIBRARY;

    return await this.bookCopyRepository.save(bookCopy);
  }

  async markAsBorrowed(id: string): Promise<BookCopy> {
    const bookCopy = await this.findOne(id);

    if (bookCopy.status === BookCopyStatus.BORROWED) {
      throw new BadRequestException('This book is already borrowed');
    }

    bookCopy.currentShelfId = null;
    bookCopy.currentTableId = null;
    bookCopy.status = BookCopyStatus.BORROWED;

    return await this.bookCopyRepository.save(bookCopy);
  }

  async markAsReturned(id: string, shelfId: string): Promise<BookCopy> {
    const bookCopy = await this.findOne(id);

    bookCopy.currentShelfId = shelfId;
    bookCopy.currentTableId = null;
    bookCopy.status = BookCopyStatus.AVAILABLE;

    return await this.bookCopyRepository.save(bookCopy);
  }

  async getLocation(barcode: string): Promise<BookCopyResponseDto> {
    const bookCopy = await this.findByBarcode(barcode);

    let currentLocation;

    if (bookCopy.status === BookCopyStatus.BORROWED) {
      currentLocation = { type: 'borrowed' as const };
    } else if (bookCopy.currentShelf) {
      currentLocation = {
        type: 'shelf' as const,
        id: bookCopy.currentShelf.id,
        code: bookCopy.currentShelf.shelfCode,
      };
    } else if (bookCopy.currentTable) {
      currentLocation = {
        type: 'table' as const,
        id: bookCopy.currentTable.id,
        code: bookCopy.currentTable.tableCode,
      };
    } else {
      currentLocation = { type: 'none' as const };
    }

    return {
      id: bookCopy.id,
      bookId: bookCopy.bookId,
      barcode: bookCopy.barcode,
      status: bookCopy.status,
      notes: bookCopy.notes,
      createdAt: bookCopy.createdAt,
      updatedAt: bookCopy.updatedAt,
      currentLocation,
      book: bookCopy.book ? {
        id: String(bookCopy.book.id),
        title: bookCopy.book.title,
        author: bookCopy.book.author,
        isbn: bookCopy.book.isbn,
      } : undefined,
    };
  }
}