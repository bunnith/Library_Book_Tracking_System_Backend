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
} from '@nestjs/common';
import { BooksService } from './books.service';
import CreateBookDto from './dto/create-book.dto';
import UpdateBookDto from './dto/update-book.dto';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import { RolesGuard } from '../authentication/guards/roles.guard';
import { Roles } from '../authentication/decorators/roles.decorator';
import { Role } from '../authentication/enums/role.enum';

@Controller('books')
@UseGuards(JwtAuthenticationGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  // STAFF only - Create, Update & Delete books
  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }

  // Get books
  @Get()
  findAll(@Query('simple') simple?: string) {
    if (simple === 'true') {
      return this.booksService.findAllSimple();
    }
    return this.booksService.findAll();
  }

  @Get('stats')
  getStats() {
    return this.booksService.getStats();
  }

  // Search books by title, author, or ISBN
  @Get('search')
  search(@Query('q') searchTerm: string) {
    return this.booksService.search(searchTerm);
  }

  @Get('available')
  findAvailable() {
    return this.booksService.findAvailable();
  }

  // @Get('low-stock')
  // findLowStock(@Query('threshold', ParseIntPipe) threshold?: number) {
  //   return this.booksService.findLowStock(threshold);
  // }

  // Get books by category
  @Get('category/:categoryId')
  findByCategory(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.booksService.findByCategory(categoryId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
}
