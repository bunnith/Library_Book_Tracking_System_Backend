// src/shelf/shelf.controller.ts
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
import { ShelfService } from './shelf.service';
import { CreateShelfDto } from './dto/create-shelf.dto';
import { UpdateShelfDto } from './dto/update-shelf.dto';
import { ShelfResponseDto } from './dto/shelf-response.dto';
import JwtAuthenticationGuard from '../authentication/guards/jwt-authentication.guard';

@ApiTags('Shelves')
@Controller('shelves')
@UseGuards(JwtAuthenticationGuard)
@ApiBearerAuth()
export class ShelfController {
  constructor(private readonly shelfService: ShelfService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new shelf' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Shelf created successfully',
    type: ShelfResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Shelf code or QR code already exists',
  })
  async create(@Body() createShelfDto: CreateShelfDto) {
    return await this.shelfService.create(createShelfDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all shelves or filter by section' })
  @ApiQuery({
    name: 'section',
    required: false,
    description: 'Filter by section (e.g., Fiction, Science)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns shelves',
    type: [ShelfResponseDto],
  })
  async findAll(@Query('section') section?: string) {
    if (section) {
      return await this.shelfService.findBySection(section);
    }
    return await this.shelfService.findAll();
  }

  @Get('qr/:qrCode')
  @ApiOperation({ summary: 'Get a shelf by QR code (for scanning)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the shelf',
    type: ShelfResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shelf not found',
  })
  async findByQrCode(@Param('qrCode') qrCode: string) {
    return await this.shelfService.findByQrCode(qrCode);
  }

  @Get('code/:shelfCode')
  @ApiOperation({ summary: 'Get a shelf by shelf code' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the shelf',
    type: ShelfResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shelf not found',
  })
  async findByShelfCode(@Param('shelfCode') shelfCode: string) {
    return await this.shelfService.findByShelfCode(shelfCode);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a shelf by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the shelf',
    type: ShelfResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shelf not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.shelfService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a shelf' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shelf updated successfully',
    type: ShelfResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shelf not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Shelf code or QR code already exists',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateShelfDto: UpdateShelfDto,
  ) {
    return await this.shelfService.update(id, updateShelfDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a shelf' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Shelf deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shelf not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Cannot delete shelf with books on it',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.shelfService.remove(id);
  }
}