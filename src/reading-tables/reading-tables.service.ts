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
import { QRCodeService } from '../common/services/qr-code.service';

@Injectable()
export class ReadingTablesService {
  constructor(
    @InjectRepository(ReadingTables)
    private readonly readingTableRepository: Repository<ReadingTables>,
    private readonly qrCodeService: QRCodeService, // Inject QR service
  ) {}

  async create(createDto: CreateReadingTableDto): Promise<ReadingTables> {
    const existingTableCode = await this.readingTableRepository.findOne({
      where: { tableCode: createDto.tableCode },
    });

    if (existingTableCode) {
      throw new ConflictException('Table code already exists');
    }

    // Auto-generate QR code if not provided
    let qrCode = createDto.qrCode;
    if (!qrCode) {
      qrCode = this.qrCodeService.generateTableQRData(createDto.tableCode);
    }

    // Check if QR code already exists
    const existingQrCode = await this.readingTableRepository.findOne({
      where: { qrCode },
    });

    if (existingQrCode) {
      throw new ConflictException('QR code already exists');
    }

    const table = this.readingTableRepository.create({
      ...createDto,
      qrCode,
    });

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

  async findByShelf(shelfId: string): Promise<ReadingTables[]> {
    return await this.readingTableRepository.find({
      where: { shelfId },
      order: { tableCode: 'ASC' },
    });
  }

  async getTableHierarchy(id: string): Promise<ReadingTables> {
    const table = await this.readingTableRepository.findOne({
      where: { id },
      relations: ['shelf'],
    });

    if (!table) {
      throw new NotFoundException(`Reading table with ID ${id} not found`);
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
    await this.readingTableRepository.remove(table);
  }

  // NEW: Get QR code image for a table
  async getQRCodeImage(id: string): Promise<string> {
    const table = await this.findOne(id);
    return await this.qrCodeService.generateQRCodeDataURL(table.qrCode);
  }

  // NEW: Get QR code buffer for printing
  async getQRCodeBuffer(id: string): Promise<Buffer> {
    const table = await this.findOne(id);
    return await this.qrCodeService.generateQRCodeBuffer(table.qrCode);
  }
}