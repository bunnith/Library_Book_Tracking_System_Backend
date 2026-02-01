// src/reading-tables/reading-tables.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReadingTables } from './entities/reading-tables.entity';
import { CreateReadingTableDto } from './dto/create-reading-table.dto';
import { UpdateReadingTableDto } from './dto/update-reading-table.dto';

@Injectable()
export class ReadingTablesService {
  constructor(
    @InjectRepository(ReadingTables)
    private readonly readingTableRepository: Repository<ReadingTables>,
  ) {}

  async create(createDto: CreateReadingTableDto): Promise<ReadingTables> {
    const [existingTableCode, existingQrCode] = await Promise.all([
      this.readingTableRepository.findOne({
        where: { tableCode: createDto.tableCode },
      }),
      this.readingTableRepository.findOne({
        where: { qrCode: createDto.qrCode },
      }),
    ]);

    if (existingTableCode) {
      throw new ConflictException('Table code already exists');
    }

    if (existingQrCode) {
      throw new ConflictException('QR code already exists');
    }

    const table = this.readingTableRepository.create(createDto);
    return await this.readingTableRepository.save(table);
  }

  async findAll(): Promise<ReadingTables[]> {
    return await this.readingTableRepository.find({
      order: { tableCode: 'ASC' },
    });
  }

  async findOne(id: string): Promise<ReadingTables> {
    const table = await this.readingTableRepository.findOne({
      where: { id },
    });

    if (!table) {
      throw new NotFoundException(`Reading table with ID ${id} not found`);
    }

    return table;
  }

  async findByQrCode(qrCode: string): Promise<ReadingTables> {
    const table = await this.readingTableRepository.findOne({
      where: { qrCode },
    });

    if (!table) {
      throw new NotFoundException(`Reading table with QR code ${qrCode} not found`);
    }

    return table;
  }

  async findByTableCode(tableCode: string): Promise<ReadingTables> {
    const table = await this.readingTableRepository.findOne({
      where: { tableCode },
    });

    if (!table) {
      throw new NotFoundException(`Reading table with code ${tableCode} not found`);
    }

    return table;
  }

  async update(id: string, updateDto: UpdateReadingTableDto): Promise<ReadingTables> {
    const table = await this.findOne(id);

    if (updateDto.tableCode && updateDto.tableCode !== table.tableCode) {
      const existing = await this.readingTableRepository.findOne({
        where: { tableCode: updateDto.tableCode },
      });
      if (existing) {
        throw new ConflictException('Table code already exists');
      }
    }

    if (updateDto.qrCode && updateDto.qrCode !== table.qrCode) {
      const existing = await this.readingTableRepository.findOne({
        where: { qrCode: updateDto.qrCode },
      });
      if (existing) {
        throw new ConflictException('QR code already exists');
      }
    }

    Object.assign(table, updateDto);
    return await this.readingTableRepository.save(table);
  }

  async remove(id: string): Promise<void> {
    const table = await this.findOne(id);

    // TODO: Check if table has books before deleting
    // if (table.currentBooks && table.currentBooks.length > 0) {
    //   throw new ConflictException('Cannot delete table with books on it');
    // }

    await this.readingTableRepository.remove(table);
  }

  async findByShelf(shelfId: string): Promise<ReadingTables[]> {
    return await this.readingTableRepository.find({
      where: { shelfId },
      order: { tableCode: 'ASC' },
    });
  }

  async getTableHierarchy(id: string): Promise<any> {
    const table = await this.findOne(id);
    return table;
  }
}