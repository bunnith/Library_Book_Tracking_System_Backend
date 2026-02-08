import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shelf } from './entities/shelf.entity';
import { CreateShelfDto } from './dto/create-shelf.dto';
import { UpdateShelfDto } from './dto/update-shelf.dto';
import { QRCodeService } from '../common/services/qr-code.service';

@Injectable()
export class ShelfService {
  constructor(
    @InjectRepository(Shelf)
    private readonly shelfRepository: Repository<Shelf>,
    private readonly qrCodeService: QRCodeService, // Inject QR service
  ) {}

  async create(createShelfDto: CreateShelfDto): Promise<Shelf> {
    const existingShelfCode = await this.shelfRepository.findOne({
      where: { shelfCode: createShelfDto.shelfCode },
    });

    if (existingShelfCode) {
      throw new ConflictException('Shelf code already exists');
    }

    // Auto-generate QR code if not provided
    let qrCode = createShelfDto.qrCode;
    if (!qrCode) {
      qrCode = this.qrCodeService.generateShelfQRData(createShelfDto.shelfCode);
    }

    // Check if QR code already exists
    const existingQrCode = await this.shelfRepository.findOne({
      where: { qrCode },
    });

    if (existingQrCode) {
      throw new ConflictException('QR code already exists');
    }

    const shelf = this.shelfRepository.create({
      ...createShelfDto,
      qrCode,
    });

    return await this.shelfRepository.save(shelf);
  }

  async findAll(): Promise<Shelf[]> {
    return await this.shelfRepository.find({
      order: { shelfCode: 'ASC' },
    });
  }

  async findBySection(section: string): Promise<Shelf[]> {
    return await this.shelfRepository.find({
      where: { section },
      order: { rowNumber: 'ASC', shelfCode: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Shelf> {
    const shelf = await this.shelfRepository.findOne({
      where: { id },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with ID ${id} not found`);
    }

    return shelf;
  }

  async findByQrCode(qrCode: string): Promise<Shelf> {
    const shelf = await this.shelfRepository.findOne({
      where: { qrCode },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with QR code ${qrCode} not found`);
    }

    return shelf;
  }

  async findByShelfCode(shelfCode: string): Promise<Shelf> {
    const shelf = await this.shelfRepository.findOne({
      where: { shelfCode },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with code ${shelfCode} not found`);
    }

    return shelf;
  }

  async update(id: string, updateShelfDto: UpdateShelfDto): Promise<Shelf> {
    const shelf = await this.findOne(id);

    if (updateShelfDto.shelfCode && updateShelfDto.shelfCode !== shelf.shelfCode) {
      const existing = await this.shelfRepository.findOne({
        where: { shelfCode: updateShelfDto.shelfCode },
      });
      if (existing) {
        throw new ConflictException('Shelf code already exists');
      }
    }

    if (updateShelfDto.qrCode && updateShelfDto.qrCode !== shelf.qrCode) {
      const existing = await this.shelfRepository.findOne({
        where: { qrCode: updateShelfDto.qrCode },
      });
      if (existing) {
        throw new ConflictException('QR code already exists');
      }
    }

    Object.assign(shelf, updateShelfDto);
    return await this.shelfRepository.save(shelf);
  }

  async remove(id: string): Promise<void> {
    const shelf = await this.findOne(id);
    await this.shelfRepository.remove(shelf);
  }

  // NEW: Get QR code image for a shelf
  async getQRCodeImage(id: string): Promise<string> {
    const shelf = await this.findOne(id);
    return await this.qrCodeService.generateQRCodeDataURL(shelf.qrCode);
  }

  // NEW: Get QR code buffer for printing
  async getQRCodeBuffer(id: string): Promise<Buffer> {
    const shelf = await this.findOne(id);
    return await this.qrCodeService.generateQRCodeBuffer(shelf.qrCode);
  }
}