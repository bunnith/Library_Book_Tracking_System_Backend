// src/tables/tables.controller.ts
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
import { ReadingTablesService } from './reading-tables.service';
import { CreateReadingTableDto } from './dto/create-reading-table.dto';
import { UpdateReadingTableDto } from './dto/update-reading-table.dto';
import { ReadingTableResponseDto } from './dto/reading-table-response.dto';
import JwtAuthenticationGuard from '../authentication/guards/jwt-authentication.guard';

@ApiTags('Tables')
@Controller('tables')
@UseGuards(JwtAuthenticationGuard)
@ApiBearerAuth()
export class TablesController {
  constructor(private readonly tablesService: ReadingTablesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new table' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Table created successfully',
    type: ReadingTableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Table code or QR code already exists',
  })
  async create(@Body() createTableDto: CreateReadingTableDto) {
    return await this.tablesService.create(createTableDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tables or filter by shelf' })
  @ApiQuery({
    name: 'shelfId',
    required: false,
    description: 'Filter by shelf ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns tables',
    type: [ReadingTableResponseDto],
  })
  async findAll(@Query('shelfId') shelfId?: string) {
    if (shelfId) {
      return await this.tablesService.findByShelf(shelfId);
    }
    return await this.tablesService.findAll();
  }

  @Get('qr/:qrCode')
  @ApiOperation({ summary: 'Get a table by QR code' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the table',
    type: ReadingTableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  async findByQrCode(@Param('qrCode') qrCode: string) {
    return await this.tablesService.findByQrCode(qrCode);
  }

  @Get('code/:tableCode')
  @ApiOperation({ summary: 'Get a table by table code' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the table',
    type: ReadingTableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  async findByTableCode(@Param('tableCode') tableCode: string) {
    return await this.tablesService.findByTableCode(tableCode);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a table by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the table',
    type: ReadingTableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.tablesService.findOne(id);
  }

  @Get(':id/hierarchy')
  @ApiOperation({
    summary: 'Get table hierarchy (table → shelf → location)',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  async getHierarchy(@Param('id', ParseUUIDPipe) id: string) {
    return await this.tablesService.getTableHierarchy(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a table' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Table updated successfully',
    type: ReadingTableResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Table code or QR code already exists',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTableDto: UpdateReadingTableDto,
  ) {
    return await this.tablesService.update(id, updateTableDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a table' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Table deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Table not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Cannot delete table with existing book copies',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.tablesService.remove(id);
  }
}