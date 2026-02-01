// src/shelf/shelf.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shelf } from './entities/shelf.entity';
import { CreateShelfDto } from './dto/create-shelf.dto';
import { UpdateShelfDto } from './dto/update-shelf.dto';

@Injectable()
export class ShelfService {
  constructor(
    @InjectRepository(Shelf)
    private readonly shelfRepository: Repository<Shelf>,
  ) {}

  async create(createShelfDto: CreateShelfDto): Promise<Shelf> {
    const [existingShelfCode, existingQrCode] = await Promise.all([
      this.shelfRepository.findOne({
        where: { shelfCode: createShelfDto.shelfCode },
      }),
      this.shelfRepository.findOne({
        where: { qrCode: createShelfDto.qrCode },
      }),
    ]);

    if (existingShelfCode) {
      throw new ConflictException('Shelf code already exists');
    }

    if (existingQrCode) {
      throw new ConflictException('QR code already exists');
    }

    const shelf = this.shelfRepository.create(createShelfDto);
    return await this.shelfRepository.save(shelf);
  }

  async findAll(): Promise<Shelf[]> {
    return await this.shelfRepository.find({
      order: { shelfCode: 'ASC' },
    });
  }

  async findBySection(section: string): Promise<Shelf[]> {
    return await this.shelfRepository.find({
      where: { description: section },
      order: { shelfCode: 'ASC' },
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
    
    // TODO: Check if shelf has books before deleting
    // if (shelf.currentBooks && shelf.currentBooks.length > 0) {
    //   throw new ConflictException('Cannot delete shelf with books on it');
    // }

    await this.shelfRepository.remove(shelf);
  }
}