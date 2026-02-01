import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookCategory } from './entities/book-category.entity';
import CreateBookCategoryDto from './dto/create-book-category.dto';
import UpdateBookCategoryDto from './dto/update-book-category.dto';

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
      where: { categoryname: createBookCategoryDto.categoryname },
    });

    if (existingCategory) {
      throw new ConflictException(
        `Category with name "${createBookCategoryDto.categoryname}" already exists`,
      );
    }

    // preset icon → iconValue REQUIRED
    if (
      createBookCategoryDto.iconType === 'preset' &&
      !createBookCategoryDto.iconValue
    ) {
      throw new BadRequestException(
        'iconValue is required when iconType is preset',
      );
    }

    // custom icon → FILE REQUIRED
    if (createBookCategoryDto.iconType === 'custom' && !icon) {
      throw new BadRequestException(
        'Icon file is required when iconType is custom',
      );
    }

    // Handle icon storage logic
    let iconValue = createBookCategoryDto.iconValue ?? 'book';

    if (createBookCategoryDto.iconType === 'custom' && icon) {
      // Example: save filename (you can replace with cloud upload later)
      iconValue = icon.filename;
    }

    // Create new category with icon
    const newCategory = this.bookCategoryRepository.create({
      categoryname: createBookCategoryDto.categoryname,
      description: createBookCategoryDto.description,
      iconType: createBookCategoryDto.iconType ?? 'preset',
      iconValue,
    });

    const savedCategory = await this.bookCategoryRepository.save(newCategory);

    return {
      message: 'Book category created successfully',
      data: savedCategory,
    };
  }

  // Get all book categories
  async findAll() {
    const categories = await this.bookCategoryRepository.find({
      relations: ['books'],
      order: { createdAt: 'DESC' },
    });

    return {
      message: 'Book categories retrieved successfully',
      count: categories.length,
      data: categories,
    };
  }

  //Get all categories without relations
  async findAllSimple() {
    const categories = await this.bookCategoryRepository.find({
      order: { categoryname: 'ASC' },
    });

    return {
      message: 'Book categories retrieved successfully',
      count: categories.length,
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
      where: { categoryname: name },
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
    // Check if category exists
    const category = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
    });

    if (!category) {
      throw new NotFoundException(`Book category with ID ${id} not found`);
    }

    // If updating category name, check for duplicates
    if (updateBookCategoryDto.categoryname) {
      const existingCategory = await this.bookCategoryRepository.findOne({
        where: { categoryname: updateBookCategoryDto.categoryname },
      });

      if (existingCategory && existingCategory.category_id !== id) {
        throw new ConflictException(
          `Category with name "${updateBookCategoryDto.categoryname}" already exists`,
        );
      }
    }

    // Prepare update data with icon fields
    const updateData: Partial<BookCategory> = {};

    if (updateBookCategoryDto.categoryname) {
      updateData.categoryname = updateBookCategoryDto.categoryname;
    }
    if (updateBookCategoryDto.description !== undefined) {
      updateData.description = updateBookCategoryDto.description;
    }
    if (updateBookCategoryDto.iconType) {
      updateData.iconType = updateBookCategoryDto.iconType;
    }
    if (updateBookCategoryDto.iconValue !== undefined) {
      updateData.iconValue = updateBookCategoryDto.iconValue;
    }

    // Update category
    await this.bookCategoryRepository.update(id, updateData);

    // Fetch updated category
    const updatedCategory = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
      // relations: ['books'],
    });

    return {
      message: 'Book category updated successfully',
      data: updatedCategory,
    };
  }

  //Delete a book category
  async remove(id: number) {
    // Check if category exists
    const category = await this.bookCategoryRepository.findOne({
      where: { category_id: id },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Book category with ID ${id} not found`);
    }

    //Check if category has books
    if (category.books && category.books.length > 0) {
      throw new ConflictException(
        `Cannot delete category "${category.categoryname}" because it has ${category.books.length} book(s) associated with it`,
      );
    }

    // Delete category
    await this.bookCategoryRepository.delete(id);

    return {
      message: 'Book category deleted successfully',
      data: {
        category_id: id,
        categoryname: category.categoryname,
      },
    };
  }

  //Get category statistics
  async getStats() {
    const categories = await this.bookCategoryRepository.find({
      relations: ['books'],
    });

    const stats = categories.map((category) => ({
      category_id: category.category_id,
      categoryname: category.categoryname,
      description: category.description,
      iconType: category.iconType,
      iconValue: category.iconValue,
      bookCount: category.books ? category.books.length : 0,
      createdAt: category.createdAt,
    }));

    return {
      message: 'Category statistics retrieved successfully',
      totalCategories: categories.length,
      totalBooks: stats.reduce((sum, cat) => sum + cat.bookCount, 0),
      data: stats,
    };
  }

  // Search categories by name
  async search(searchTerm: string) {
    const categories = await this.bookCategoryRepository
      .createQueryBuilder('category')
      .where('category.categoryname ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .orWhere('category.description ILIKE :searchTerm', {
        searchTerm: `%${searchTerm}%`,
      })
      .leftJoinAndSelect('category.books', 'books')
      .orderBy('category.categoryname', 'ASC')
      .getMany();

    return {
      message: 'Search completed successfully',
      count: categories.length,
      data: categories,
    };
  }
}
