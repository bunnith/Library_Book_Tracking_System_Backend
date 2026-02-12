import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookCategory } from './entities/book-category.entity';
import { CreateBookCategoryDto } from './dto/create-book-category.dto';
import { UpdateBookCategoryDto } from './dto/update-book-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import * as path from 'path';
import * as fs from 'fs';
import { promisify } from 'util';

const unlinkAsync = promisify(fs.unlink);

@Injectable()
export class BookCategoriesService {
  constructor(
    @InjectRepository(BookCategory)
    private readonly bookCategoryRepository: Repository<BookCategory>,
  ) {}

  //Create a new book category
  async create(
    createBookCategoryDto: CreateBookCategoryDto,
    icon?: Express.Multer.File,
  ) {
    // Check if category name already exists
    const existingCategory = await this.bookCategoryRepository.findOne({
      where: { categoryName: createBookCategoryDto.categoryName },
    });

    if (existingCategory) {
      throw new ConflictException(
        `Category with name "${createBookCategoryDto.categoryName}" already exists`,
      );
    }

    // Handle icon based on type
    let iconValue = createBookCategoryDto.iconValue;

    if (createBookCategoryDto.iconType === 'custom' && icon) {
      // Save the uploaded file and store its path
      const uploadPath = path.join(process.cwd(), 'uploads', 'category-icons');

      // Ensure directory exists
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      const fileName = `${Date.now()}-${icon.originalname}`;
      const filePath = path.join(uploadPath, fileName);

      fs.writeFileSync(filePath, icon.buffer);

      // Store relative path that can be served by static file serving
      iconValue = `/uploads/category-icons/${fileName}`;
    }

    // Create new category with icon
    const newCategory = this.bookCategoryRepository.create({
      ...createBookCategoryDto,
      iconValue,
    });

    try {
      const savedCategory = await this.bookCategoryRepository.save(newCategory);
      return {
        message: 'Category created successfully',
        data: savedCategory,
      };
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Category name already exists');
      }
      throw error;
    }
  }

  // Get all book categories
  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;

    const [categories, total] = await this.bookCategoryRepository.findAndCount({
      relations: ['books'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: 'Book categories retrieved successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: categories,
    };
  }

  //Get all categories without relations
  async findAllSimple(pagination: PaginationDto) {
    const { page, limit } = pagination;

    const [categories, total] = await this.bookCategoryRepository.findAndCount({
      order: { categoryName: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: 'Book categories retrieved successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: categories,
    };
  }

  //Get a single book category by ID
  async findOne(id: number) {
    const category = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Book category with ID ${id} not found`);
    }

    return {
      message: 'Book category retrieved successfully',
      data: category,
    };
  }

  //Get category by name
  async findByName(name: string) {
    const category = await this.bookCategoryRepository.findOne({
      where: { categoryName: name },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Book category "${name}" not found`);
    }

    return {
      message: 'Book category retrieved successfully',
      data: category,
    };
  }

  //Update a book category
  async update(id: number, updateBookCategoryDto: UpdateBookCategoryDto) {
    // Find category
    const category = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
    });

    if (!category) {
      throw new NotFoundException(`Book category with ID ${id} not found`);
    }

    // Check for duplicate name if name is being updated
    if (
      updateBookCategoryDto.categoryName &&
      updateBookCategoryDto.categoryName !== category.categoryName
    ) {
      const existingCategory = await this.bookCategoryRepository.findOne({
        where: { categoryName: updateBookCategoryDto.categoryName },
      });

      if (existingCategory) {
        throw new ConflictException(
          `Category "${updateBookCategoryDto.categoryName}" already exists`,
        );
      }
    }

    // Update category
    Object.assign(category, updateBookCategoryDto);
    const updatedCategory = await this.bookCategoryRepository.save(category);

    return {
      message: 'Book category updated successfully',
      data: updatedCategory,
    };
  }

  //Delete a book category
  async remove(id: number) {
    const category = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Book category with ID ${id} not found`);
    }

    // Check if category has books
    if (category.books && category.books.length > 0) {
      throw new ConflictException(
        `Cannot delete category "${category.categoryName}" because it has ${category.books.length} book(s) associated with it`,
      );
    }

    // Delete custom icon file if exists
    if (category.iconType === 'custom' && category.iconValue) {
      const filePath = path.join(process.cwd(), category.iconValue);
      if (fs.existsSync(filePath)) {
        try {
          await unlinkAsync(filePath);
        } catch (error) {
          console.error('Error deleting icon file:', error);
        }
      }
    }

    // Delete category
    await this.bookCategoryRepository.delete(id);

    return {
      message: 'Book category deleted successfully',
      data: {
        category_id: id,
        categoryName: category.categoryName,
      },
    };
  }

  //Get category statistics
  async getStats() {
    const stats = await this.bookCategoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.books', 'book')
      .select('category.category_id', 'id')
      .addSelect('category.categoryName', 'name')
      .addSelect('COUNT(book.id)', 'bookCount')
      .groupBy('category.category_id')
      .getRawMany();

    return {
      message: 'Category statistics retrieved successfully',
      data: stats,
    };
  }

  // Search categories by name
  async search(searchTerm: string, pagination: PaginationDto) {
    const { page, limit } = pagination;

    const query = this.bookCategoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.books', 'books')
      .where('category.categoryName ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orWhere('category.description ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orderBy('category.categoryName', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [categories, total] = await query.getManyAndCount();

    return {
      message: 'Search completed successfully',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: categories,
    };
  }
}
