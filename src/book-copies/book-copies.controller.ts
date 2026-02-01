// src/book-copies/book-copies.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BookCopiesService } from './book-copies.service';
import { CreateBookCopyDto } from './dto/create-book-copy.dto';
import { UpdateBookCopyDto } from './dto/update-book-copy.dto';
import { MoveToShelfDto } from './dto/move-to-shelf.dto';
import { MoveToTableDto } from './dto/move-to-table.dto';
import { BookCopyResponseDto } from './dto/book-copy-response.dto';
import { BookCopyStatus } from './entities/book-copy.entity';
import JwtAuthenticationGuard from '../authentication/guards/jwt-authentication.guard';

@ApiTags('Book Copies')
@Controller('book-copies')
@UseGuards(JwtAuthenticationGuard)
@ApiBearerAuth()
export class BookCopiesController {
  constructor(private readonly bookCopiesService: BookCopiesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new book copy' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Book copy created successfully',
    type: BookCopyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Barcode already exists',
  })
  async create(@Body() createDto: CreateBookCopyDto) {
    return await this.bookCopiesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all book copies or filter by status/book' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: BookCopyStatus,
    description: 'Filter by status',
  })
  @ApiQuery({
    name: 'bookId',
    required: false,
    description: 'Filter by book ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns book copies',
    type: [BookCopyResponseDto],
  })
  async findAll(
    @Query('status') status?: BookCopyStatus,
    @Query('bookId') bookId?: string,
  ) {
    if (status) {
      return await this.bookCopiesService.findByStatus(status);
    }
    if (bookId) {
      return await this.bookCopiesService.findByBook(bookId);
    }
    return await this.bookCopiesService.findAll();
  }

  @Get('barcode/:barcode')
  @ApiOperation({ summary: 'Get book copy by barcode (for scanning)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the book copy',
    type: BookCopyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Book copy not found',
  })
  async findByBarcode(@Param('barcode') barcode: string) {
    return await this.bookCopiesService.findByBarcode(barcode);
  }

  @Get('barcode/:barcode/location')
  @ApiOperation({ summary: 'Get current location of a book by barcode' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns book location details',
    type: BookCopyResponseDto,
  })
  async getLocation(@Param('barcode') barcode: string) {
    return await this.bookCopiesService.getLocation(barcode);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a book copy by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the book copy',
    type: BookCopyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Book copy not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.bookCopiesService.findOne(id);
  }

  @Post('barcode/:barcode/move-to-shelf')
  @ApiOperation({ summary: 'Move book to a shelf (scan book, scan shelf)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Book moved to shelf successfully',
    type: BookCopyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot move borrowed book',
  })
  async moveToShelf(
    @Param('barcode') barcode: string,
    @Body() moveDto: MoveToShelfDto,
  ) {
    return await this.bookCopiesService.moveToShelf(barcode, moveDto);
  }

  @Post('barcode/:barcode/move-to-table')
  @ApiOperation({ summary: 'Move book to a reading table (scan book, scan table)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Book moved to table successfully',
    type: BookCopyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Book is borrowed or unavailable',
  })
  async moveToTable(
    @Param('barcode') barcode: string,
    @Body() moveDto: MoveToTableDto,
  ) {
    return await this.bookCopiesService.moveToTable(barcode, moveDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a book copy' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Book copy updated successfully',
    type: BookCopyResponseDto,
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateBookCopyDto,
  ) {
    return await this.bookCopiesService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a book copy' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Book copy deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Cannot delete borrowed book copy',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.bookCopiesService.remove(id);
  }
}