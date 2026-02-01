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
import { BookCopiesService } from './book-copies.service';
import { CreateBookCopyDto } from './dto/create-book-copy.dto';
import UpdateBookCopyDto from './dto/update-book-copy.dto';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import { RolesGuard } from '../authentication/guards/roles.guard';
import { Roles } from '../authentication/decorators/roles.decorator';
import { Role } from '../authentication/enums/role.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CopyStatus } from './enums/copy-status.enum';

@Controller('book-copies')
@UseGuards(JwtAuthenticationGuard)
export class BookCopiesController {
  constructor(private readonly bookCopiesService: BookCopiesService) {}

  // STAFF only - Create, Update & Delete copies
  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  create(@Body() createBookCopyDto: CreateBookCopyDto) {
    return this.bookCopiesService.create(createBookCopyDto);
  }

  //   @Post('generate')
  //   @UseGuards(RolesGuard)
  //   @Roles(Role.STAFF)
  //   async generateBarcode() {
  //     const barcode = await this.bookCopiesService.generateBarcode();
  //     return {
  //       message: 'Barcode generated successfully',
  //       barcode,
  //     };
  //   }

  @Post('multiple')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  createMultiple(
    @Body('book_id', ParseIntPipe) bookId: number,
    @Body('quantity', ParseIntPipe) quantity: number,
  ) {
    return this.bookCopiesService.createMultiple(bookId, quantity);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookCopyDto: UpdateBookCopyDto,
  ) {
    return this.bookCopiesService.update(id, updateBookCopyDto);
  }

  //   @Patch(':id/location')
  //   @UseGuards(RolesGuard)
  //   @Roles(Role.STAFF)
  //   updateLocation(
  //     @Param('id', ParseIntPipe) id: number,
  //     @Body('location_id', ParseIntPipe) locationId: number,
  //   ) {
  //     return this.bookCopiesService.updateLocation(id, locationId);
  //   }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: CopyStatus,
  ) {
    return this.bookCopiesService.updateStatus(id, status);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bookCopiesService.remove(id);
  }

  // Get book copies - accessible to all authenticated users
  @Get()
  findAll() {
    return this.bookCopiesService.findAll(
      PaginationDto.page || 1,
      PaginationDto.limit || 10,
    );
  }

  @Get('stats')
  getStats() {
    return this.bookCopiesService.getStats();
  }

  @Get('search')
  search(
    @Query('q') searchTerm: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.bookCopiesService.search(
      searchTerm,
      paginationDto.page || 1,
      paginationDto.limit || 10,
    );
  }

  @Get('available')
  findAvailable(@Query() paginationDto: PaginationDto) {
    return this.bookCopiesService.findAvailable(
      paginationDto.page || 1,
      paginationDto.limit || 10,
    );
  }

  @Get('barcode/:barcode')
  findByBarcode(@Param('barcode') barcode: string) {
    return this.bookCopiesService.findByBarcode(barcode);
  }

  @Get('book/:bookId')
  findByBook(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.bookCopiesService.findByBook(
      bookId,
      paginationDto.page || 1,
      paginationDto.limit || 10,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookCopiesService.findOne(id);
  }
}
