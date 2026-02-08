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
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Response } from 'express';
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
  @ApiOperation({ summary: 'Create a new shelf (QR code auto-generated)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Shelf created successfully with QR code',
    type: ShelfResponseDto,
  })
  async create(@Body() createShelfDto: CreateShelfDto) {
    return await this.shelfService.create(createShelfDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all shelves' })
  @ApiQuery({
    name: 'section',
    required: false,
    description: 'Filter by section',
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
  @ApiOperation({ summary: 'Get shelf by QR code (for scanning)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the shelf',
    type: ShelfResponseDto,
  })
  async findByQrCode(@Param('qrCode') qrCode: string) {
    return await this.shelfService.findByQrCode(qrCode);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a shelf by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the shelf',
    type: ShelfResponseDto,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.shelfService.findOne(id);
  }

  // NEW: Get QR code image
  @Get(':id/qr-image')
  @ApiOperation({ summary: 'Get shelf QR code as base64 image' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns QR code as base64 data URL',
  })
  async getQRCodeImage(@Param('id', ParseUUIDPipe) id: string) {
    const qrCodeDataURL = await this.shelfService.getQRCodeImage(id);
    return {
      id,
      qrCode: qrCodeDataURL,
      format: 'base64',
    };
  }

  // NEW: Download QR code as PNG
  @Get(':id/qr-download')
  @ApiOperation({ summary: 'Download shelf QR code as PNG file' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Downloads QR code PNG file',
  })
  async downloadQRCode(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() res: Response,
  ) {
    const shelf = await this.shelfService.findOne(id);
    const qrCodeBuffer = await this.shelfService.getQRCodeBuffer(id);

    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="shelf-${shelf.shelfCode}.png"`,
    });

    res.send(qrCodeBuffer);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a shelf' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shelf updated successfully',
    type: ShelfResponseDto,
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
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.shelfService.remove(id);
  }
}