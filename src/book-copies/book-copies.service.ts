import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, ILike } from 'typeorm';
import { BookCopy } from './entities/book-copy.entity';
import Book from 'src/books/entities/book.entity';
import { CreateBookCopyDto } from './dto/create-book-copy.dto';
import UpdateBookCopyDto from './dto/update-book-copy.dto';
import { CopyStatus } from './enums/copy-status.enum';
import { CreateMultipleCopiesDto } from './dto/create-multiple-copies.dto';

@Injectable()
export class BookCopiesService {
  constructor(
    @InjectRepository(BookCopy)
    private readonly bookCopiesRepository: Repository<BookCopy>,
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
    private readonly dataSource: DataSource,
  ) {}
  // Generate Barcode
  async generateBarcode(manager: EntityManager): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `LBTS-${year}-`;

    const lastCopy = await manager
      .createQueryBuilder(BookCopy, 'copy')
      .where('copy.barcode LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('copy.id', 'DESC')
      .setLock('pessimistic_write')
      .getOne();

    let nextNumber = 1;

    if (lastCopy) {
      const lastNumber = Number(lastCopy.barcode.replace(prefix, ''));
      nextNumber = lastNumber + 1;
    }

    return `${prefix}${String(nextNumber).padStart(5, '0')}`;
  }

  //Create Book Copy
  async create(dto: CreateBookCopyDto) {
    //Check if the book exists
    const book = await this.booksRepository.findOne({
      where: { id: dto.book_id },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.book_id} not found`);
    }

    // Create new BookCopy
    return this.dataSource.transaction(async (manager) => {
      const barcode = await this.generateBarcode(manager);

      const copy = manager.create(BookCopy, {
        barcode,
        book,
        book_id: dto.book_id,
        // location_id: dto.location_id,
        call_number: dto.call_number ?? null,
        status: dto.status ?? CopyStatus.AVAILABLE,
        acquisition_date: dto.acquisition_date ?? null,
        notes: dto.notes ?? null,
      });

      const saved = await manager.save(copy);

      return {
        message: 'Book copy created successfully',
        data: saved,
      };
    });
  }

  // Create multiple copies for a book
  async createMultipleCopies(dto: CreateMultipleCopiesDto) {
    // Validate quantity first
    if (!dto.quantity || dto.quantity < 1 || dto.quantity > 100) {
      throw new BadRequestException('Quantity must be between 1 and 100');
    }

    const book = await this.booksRepository.findOne({
      where: { id: dto.book_id },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.book_id} not found.`);
    }

    return this.dataSource.transaction(async (manager) => {
      const createdCopies: BookCopy[] = [];

      for (let i = 0; i < dto.quantity; i++) {
        const barcode = await this.generateBarcode(manager);

        const copy = manager.getRepository(BookCopy).create({
          barcode,
          book,
          book_id: dto.book_id,
          call_number: dto.call_number ?? null,
          status: dto.status ?? CopyStatus.AVAILABLE,
          acquisition_date: dto.acquisition_date ?? null,
          notes: dto.notes ?? null,
        });

        const savedCopy = await manager.save(copy);
        createdCopies.push(savedCopy);
      }

      return {
        message: `${dto.quantity} book copies created successfully`,
        count: createdCopies.length,
        data: createdCopies,
      };
    });
  }

  // get all book copies
  async findAll(page = 1, limit = 10) {
    page = Math.max(1, page);
    limit = Math.min(Math.max(limit, 1), 100);

    const skip = (page - 1) * limit;

    const [copies, total] = await this.bookCopiesRepository.findAndCount({
      relations: ['book', 'book.category'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      message: 'Book copies retrieved successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: copies,
    };
  }

  // get a book copy by ID
  async findOne(id: number) {
    const copy = await this.bookCopiesRepository.findOne({
      where: { id },
      relations: ['book', 'book.category'],
    });

    if (!copy) {
      throw new NotFoundException(`Book copy with ID ${id} not found`);
    }

    return { message: 'Book copy retrieved successfully', data: copy };
  }

  // find by barcode
  async findByBarcode(barcode: string) {
    const copy = await this.bookCopiesRepository.findOne({
      where: { barcode },
      relations: ['book', 'book.category'],
    });

    if (!copy) {
      throw new NotFoundException(
        `Book copy with barcode ${barcode} not found`,
      );
    }

    return { message: 'Book copy retrieved successfully', data: copy };
  }

  // find by book
  async findByBook(bookId: number, page = 1, limit = 10) {
    const book = await this.booksRepository.findOne({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found`);
    }

    page = Math.max(page, 1);
    limit = Math.min(Math.max(limit, 1), 100);

    const [copies, total] = await this.bookCopiesRepository.findAndCount({
      where: {
        book: {
          id: bookId,
        },
      },
      relations: ['book'],
      order: { barcode: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: 'Book copies retrieved successfully',
      book: {
        id: book.id,
        title: book.title,
      },
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: copies,
    };
  }

  // find available copies
  async findAvailable(page = 1, limit = 10) {
    const [copies, total] = await this.bookCopiesRepository.findAndCount({
      where: { status: CopyStatus.AVAILABLE },
      relations: ['book', 'book.category'],
      order: { barcode: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: 'Available book copies retrieved successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: copies,
    };
  }

  //search book copies
  async search(searchTerm: string, page = 1, limit = 10) {
    page = Math.max(1, page);
    limit = Math.min(Math.max(limit, 1), 100);
    const [copies, total] = await this.bookCopiesRepository.findAndCount({
      where: [
        { barcode: ILike(`%${searchTerm}%`) },
        { call_number: ILike(`%${searchTerm}%`) },
        { book: { title: ILike(`%${searchTerm}%`) } },
        { book: { author: ILike(`%${searchTerm}%`) } },
      ],
      relations: ['book', 'book.category'],
      order: { barcode: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: 'Search completed successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: copies,
    };
  }

  // udate copy
  async update(id: number, dto: UpdateBookCopyDto) {
    const copy = await this.bookCopiesRepository.findOne({
      where: { id },
    });

    if (!copy) {
      throw new NotFoundException(`Book copy with ID ${id} not found`);
    }

    if (dto.book_id && dto.book_id !== copy.book?.id) {
      const book = await this.booksRepository.findOne({
        where: { id: dto.book_id },
      });

      if (!book) {
        throw new NotFoundException(`Book with ID ${dto.book_id} not found`);
      }
    }

    try {
      await this.bookCopiesRepository.update(id, dto);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Barcode already exists');
      }
      throw error;
    }

    const updatedCopy = await this.bookCopiesRepository.findOne({
      where: { id },
      relations: ['book', 'book.category'],
    });

    return {
      message: 'Book copy updated successfully',
      data: updatedCopy,
    };
  }

  // update location
  // async updateLocation(id: number, locationId: number) {
  //   const copy = await this.bookCopiesRepository.findOne({
  //     where: { id },
  //   });

  //   if (!copy) {
  //     throw new NotFoundException(`Book copy with ID ${id} not found`);
  //   }

  //   // Validate location exists (IMPORTANT)
  //   const location = await this.locationsRepository.findOne({
  //     where: { id: locationId },
  //   });

  //   if (!location) {
  //     throw new NotFoundException(`Location with ID ${locationId} not found`);
  //   }

  //   try {
  //     await this.bookCopiesRepository.update(id, {
  //       location_id: locationId,
  //     });
  //   } catch (error: any) {
  //     throw new BadRequestException('Failed to update copy location');
  //   }

  //   const updatedCopy = await this.bookCopiesRepository.findOne({
  //     where: { id },
  //     relations: ['book', 'location'],
  //   });

  //   return {
  //     message: 'Book copy location updated successfully',
  //     data: updatedCopy,
  //   };
  // }

  // update status
  async updateStatus(id: number, status: CopyStatus) {
    const copy = await this.bookCopiesRepository.findOne({
      where: { id },
    });

    if (!copy) {
      throw new NotFoundException(`Book copy with ID ${id} not found`);
    }

    await this.bookCopiesRepository.update(id, { status });

    const updatedCopy = await this.bookCopiesRepository.findOne({
      where: { id },
      relations: ['book'],
    });

    return {
      message: 'Book copy status updated successfully',
      data: updatedCopy,
    };
  }

  // delete copy
  async remove(id: number) {
    const copy = await this.bookCopiesRepository.findOne({
      where: { id },
      relations: ['book'],
    });

    if (!copy) {
      throw new NotFoundException(`Book copy not found`);
    }

    await this.bookCopiesRepository.delete(id);

    return {
      message: 'Book copy deleted successfully',
      data: { id, barcode: copy.barcode, book: copy.book.title },
    };
  }

  // get stats
  async getStats() {
    const rawStats = await this.bookCopiesRepository
      .createQueryBuilder('copy')
      .select('copy.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('copy.status')
      .getRawMany();

    const stats = {
      totalCopies: 0,
      availableCopies: 0,
      borrowedCopies: 0,
      maintenanceCopies: 0,
      lostCopies: 0,
    };

    for (const row of rawStats) {
      const count = Number(row.count);
      stats.totalCopies += count;

      switch (row.status) {
        case 'available':
          stats.availableCopies = count;
          break;
        case 'borrowed':
          stats.borrowedCopies = count;
          break;
        case 'maintenance':
          stats.maintenanceCopies = count;
          break;
        case 'lost':
          stats.lostCopies = count;
          break;
      }
    }

    return {
      message: 'Statistics retrieved successfully',
      data: {
        ...stats,
        damagedCopies:
          stats.totalCopies -
          stats.availableCopies -
          stats.borrowedCopies -
          stats.maintenanceCopies -
          stats.lostCopies,
      },
    };
  }
}
