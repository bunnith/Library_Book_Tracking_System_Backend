import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { BookCategoriesService } from './book-categories.service';
import { CreateBookCategoryDto } from './dto/create-book-category.dto';
import { UpdateBookCategoryDto } from './dto/update-book-category.dto';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import { RolesGuard } from '../authentication/guards/roles.guard';
import { Roles } from '../authentication/decorators/roles.decorator';
import { Role } from '../authentication/enums/role.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadedFile } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ApiConsumes, ApiBody } from '@nestjs/swagger';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('book-categories')
@Controller('book-categories')
@UseGuards(JwtAuthenticationGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class BookCategoriesController {
  constructor(private readonly bookCategoriesService: BookCategoriesService) {}

  // STAFF only - Create Update & Delete book category
  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('icon'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create a new book category (STAFF only)' })
  @ApiResponse({ status: 201, description: 'Category created successfully' })
  @ApiResponse({ status: 409, description: 'Category name already exists' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  create(
    @Body() createBookCategoryDto: CreateBookCategoryDto,
    @UploadedFile() icon?: Express.Multer.File,
  ) {
    return this.bookCategoriesService.create(createBookCategoryDto, icon);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a book category (STAFF only)' })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Category updated successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 409, description: 'Category name already exists' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookCategoryDto: UpdateBookCategoryDto,
  ) {
    return this.bookCategoriesService.update(id, updateBookCategoryDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a book category (STAFF only)' })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Category deleted successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({
    status: 409,
    description: 'Category has books associated with it',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bookCategoriesService.remove(id);
  }

  // Get book categories
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all book categories' })
  @ApiQuery({ name: 'simple', required: false, type: 'boolean' })
  @ApiQuery({ name: 'page', required: false, type: 'number', example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: 'number', example: 10 })
  findAll(
    @Query() pagination: PaginationDto,
    @Query('simple') simple?: string,
  ) {
    if (simple === 'true') {
      return this.bookCategoriesService.findAllSimple(pagination);
    }

    return this.bookCategoriesService.findAll(pagination);
  }

  @Get('stats')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get category statistics with book counts' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  getStats() {
    return this.bookCategoriesService.getStats();
  }

  // Search categories by name or description
  @Get('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Search categories by name or description' })
  @ApiQuery({ name: 'q', required: true, type: 'string' })
  @ApiQuery({ name: 'page', required: false, type: 'number', example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: 'number', example: 10 })
  @ApiResponse({ status: 200, description: 'Search completed successfully' })
  search(@Query('q') searchTerm: string, @Query() pagination: PaginationDto) {
    return this.bookCategoriesService.search(searchTerm, pagination);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a book category by ID' })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Category retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookCategoriesService.findOne(id);
  }
}
