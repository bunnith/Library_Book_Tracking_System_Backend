import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import CreateBookDto from './dto/create-book.dto';
import UpdateBookDto from './dto/update-book.dto';
import { BookCategory } from '../book-categories/entities/book-category.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
    @InjectRepository(BookCategory)
    private readonly categoryRepository: Repository<BookCategory>,
  ) {}

  // Create, Update and Delete book
  async create(createBookDto: CreateBookDto) {
    // Validate category exists if provided
    if (createBookDto.category_id) {
      const category = await this.categoryRepository.findOne({
        where: { category_id: createBookDto.category_id },
      });

      if (!category) {
        throw new NotFoundException(
          `Category with ID ${createBookDto.category_id} not found`,
        );
      }
    }

    // Check for duplicate ISBN if provided
    if (createBookDto.isbn) {
      const existingBook = await this.booksRepository.findOne({
        where: { isbn: createBookDto.isbn },
      });

      if (existingBook) {
        throw new ConflictException(
          `Book with ISBN ${createBookDto.isbn} already exists`,
        );
      }
    }

    // Check for duplicate barcode if provided
    if (createBookDto.barcode) {
      const existingBook = await this.booksRepository.findOne({
        where: { barcode: createBookDto.barcode },
      });

      if (existingBook) {
        throw new ConflictException(
          `Book with barcode ${createBookDto.barcode} already exists`,
        );
      }
    }

    const newBook = this.booksRepository.create(createBookDto);
    const savedBook = await this.booksRepository.save(newBook);

    // Fetch with category relation
    const bookWithCategory = await this.booksRepository.findOne({
      where: { id: savedBook.id },
      relations: ['category'],
    });

    return {
      message: 'Book created successfully',
      data: bookWithCategory,
    };
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    const book = await this.booksRepository.findOne({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    // Validate category exists if updating
    if (updateBookDto.category_id) {
      const category = await this.categoryRepository.findOne({
        where: { category_id: updateBookDto.category_id },
      });

      if (!category) {
        throw new NotFoundException(
          `Category with ID ${updateBookDto.category_id} not found`,
        );
      }
    }

    // Check for duplicate ISBN if updating
    if (updateBookDto.isbn && updateBookDto.isbn !== book.isbn) {
      const existingBook = await this.booksRepository.findOne({
        where: { isbn: updateBookDto.isbn },
      });

      if (existingBook && existingBook.id !== id) {
        throw new ConflictException(
          `Book with ISBN ${updateBookDto.isbn} already exists`,
        );
      }
    }

    // Check for duplicate barcode if updating
    if (updateBookDto.barcode && updateBookDto.barcode !== book.barcode) {
      const existingBook = await this.booksRepository.findOne({
        where: { barcode: updateBookDto.barcode },
      });

      if (existingBook && existingBook.id !== id) {
        throw new ConflictException(
          `Book with barcode ${updateBookDto.barcode} already exists`,
        );
      }
    }

    await this.booksRepository.update(id, updateBookDto);

    const updatedBook = await this.booksRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    return {
      message: 'Book updated successfully',
      data: updatedBook,
    };
  }

  async remove(id: number) {
    const book = await this.booksRepository.findOne({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    await this.booksRepository.delete(id);

    return {
      message: 'Book deleted successfully',
      data: {
        id: id,
        title: book.title,
      },
    };
  }

  //Get all books
  async findAll() {
    const books = await this.booksRepository.find({
      relations: ['category'],
      order: { createdAt: 'DESC' },
    });

    return {
      message: 'Books retrieved successfully',
      count: books.length,
      data: books,
    };
  }

  //Get all books without relations
  async findAllSimple() {
    const books = await this.booksRepository.find({
      order: { title: 'ASC' },
    });

    return {
      message: 'Books retrieved successfully',
      count: books.length,
      data: books,
    };
  }

  //Get a single book by ID
  async findOne(id: number) {
    const book = await this.booksRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return {
      message: 'Book retrieved successfully',
      data: book,
    };
  }

  //Get books by category
  async findByCategory(categoryId: number) {
    const category = await this.categoryRepository.findOne({
      where: { category_id: categoryId },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    const books = await this.booksRepository.find({
      where: { category_id: categoryId },
      relations: ['category'],
      order: { title: 'ASC' },
    });

    return {
      message: 'Books retrieved successfully',
      category: category.categoryname,
      count: books.length,
      data: books,
    };
  }

  //Search books by title or author
  async search(searchTerm: string) {
    const books = await this.booksRepository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.category', 'category')
      .where('book.title ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orWhere('book.author ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orWhere('book.isbn ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orWhere('book.barcode ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orderBy('book.title', 'ASC')
      .getMany();

    return {
      message: 'Search completed successfully',
      count: books.length,
      data: books,
    };
  }

  /**
   * Get books with low stock
   */
  async findLowStock(threshold: number = 5) {
    const books = await this.booksRepository.find({
      where: {
        stock: threshold,
      },
      relations: ['category'],
      order: { stock: 'ASC' },
    });

    return {
      message: 'Low stock books retrieved successfully',
      threshold,
      count: books.length,
      data: books,
    };
  }

  /**
   * Get available books (status = true, stock > 0)
   */
  async findAvailable() {
    const books = await this.booksRepository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.category', 'category')
      .where('book.status = :status', { status: true })
      .andWhere('book.stock > :stock', { stock: 0 })
      .orderBy('book.title', 'ASC')
      .getMany();

    return {
      message: 'Available books retrieved successfully',
      count: books.length,
      data: books,
    };
  }

  //Get book statistics
  async getStats() {
    const totalBooks = await this.booksRepository.count();
    const availableBooks = await this.booksRepository.count({
      where: { status: true },
    });
    const outOfStock = await this.booksRepository.count({
      where: { stock: 0 },
    });

    const totalStock = await this.booksRepository
      .createQueryBuilder('book')
      .select('SUM(book.stock)', 'total')
      .getRawOne();

    return {
      message: 'Statistics retrieved successfully',
      data: {
        totalBooks,
        availableBooks,
        unavailableBooks: totalBooks - availableBooks,
        outOfStock,
        totalStock: parseInt(totalStock.total) || 0,
      },
    };
  }
}
