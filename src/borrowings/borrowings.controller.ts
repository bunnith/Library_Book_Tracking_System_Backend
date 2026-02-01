// src/borrowings/borrowings.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BorrowingsService } from './borrowings.service';
import { CreateBorrowingDto } from './dto/create-borrowing.dto';
import { BorrowByBarcodeDto } from './dto/borrow-by-barcode.dto';
import { ReturnBookDto } from './dto/return-book.dto';
import { BorrowingResponseDto } from './dto/borrowing-response.dto';
import JwtAuthenticationGuard from '../authentication/guards/jwt-authentication.guard';

@ApiTags('Borrowings')
@Controller('borrowings')
@UseGuards(JwtAuthenticationGuard)
@ApiBearerAuth()
export class BorrowingsController {
  constructor(private readonly borrowingsService: BorrowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new borrowing (checkout book)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Book borrowed successfully',
    type: BorrowingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Book is not available',
  })
  async create(@Body() createDto: CreateBorrowingDto) {
    return await this.borrowingsService.create(createDto);
  }

  @Post('borrow-by-barcode')
  @ApiOperation({ summary: 'Borrow book by scanning barcode' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Book borrowed successfully',
    type: BorrowingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Book is not available',
  })
  async borrowByBarcode(@Body() dto: BorrowByBarcodeDto) {
    return await this.borrowingsService.borrowByBarcode(dto);
  }

  @Post('return-by-barcode')
  @ApiOperation({ summary: 'Return book by scanning barcode' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Book returned successfully',
    type: BorrowingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No active borrowing found',
  })
  async returnByBarcode(
    @Body() dto: { barcode: string; shelfId: string },
  ) {
    return await this.borrowingsService.returnByBarcode(
      dto.barcode,
      { shelfId: dto.shelfId },
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all borrowings' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns all borrowings',
    type: [BorrowingResponseDto],
  })
  async findAll() {
    return await this.borrowingsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active borrowings' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns all active borrowings',
    type: [BorrowingResponseDto],
  })
  async findActive() {
    return await this.borrowingsService.findActive();
  }

  @Get('overdue')
  @ApiOperation({ summary: 'Get all overdue borrowings' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns all overdue borrowings',
    type: [BorrowingResponseDto],
  })
  async findOverdue() {
    return await this.borrowingsService.findOverdue();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get borrowing history for a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns user borrowing history',
    type: [BorrowingResponseDto],
  })
  async findByUser(@Param('userId', ParseUUIDPipe) userId: string) {
    return await this.borrowingsService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a borrowing by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the borrowing with details',
    type: BorrowingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Borrowing not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.borrowingsService.getBorrowingWithDetails(id);
  }

  @Patch(':id/return')
  @ApiOperation({ summary: 'Return a borrowed book' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Book returned successfully',
    type: BorrowingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Book already returned',
  })
  async returnBook(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() returnDto: ReturnBookDto,
  ) {
    return await this.borrowingsService.returnBook(id, returnDto);
  }

  @Patch(':id/extend')
  @ApiOperation({ summary: 'Extend the due date of a borrowing' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Due date extended successfully',
    type: BorrowingResponseDto,
  })
  async extendDueDate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: { additionalDays: number },
  ) {
    return await this.borrowingsService.extendDueDate(id, dto.additionalDays);
  }
}