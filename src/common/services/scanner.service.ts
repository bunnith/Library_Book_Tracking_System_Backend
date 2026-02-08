// src/scanner/scanner.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shelf } from '../../shelf/entities/shelf.entity';
import { ReadingTables } from '../../reading-tables/entities/reading-tables.entity';

export interface ScanConfirmationResponse {
  success: boolean;
  type: 'shelf' | 'table';
  id: string;
  code: string;
  name: string;
  details: {
    section?: string;
    rowNumber?: string;
    tableNumber?: string;
    capacity?: number;
    description?: string;
  };
  message: string;
}

@Injectable()
export class ScannerService {
  constructor( 
    @InjectRepository(Shelf)
    private readonly shelfRepository: Repository<Shelf>,
    @InjectRepository(ReadingTables)
    private readonly tableRepository: Repository<ReadingTables>,
  ) {}

  /**
   * Parse QR code data to determine type
   */
  private parseQRCode(qrCode: string): { type: 'shelf' | 'table'; code: string } {
    if (qrCode.startsWith('SHELF:')) {
      return { type: 'shelf', code: qrCode.replace('SHELF:', '') };
    } else if (qrCode.startsWith('TABLE:')) {
      return { type: 'table', code: qrCode.replace('TABLE:', '') };
    }
    throw new BadRequestException('Invalid QR code format. Expected SHELF: or TABLE:');
  }

  /**
   * Scan QR code and return confirmation details
   */
  async scanAndConfirm(qrCode: string): Promise<ScanConfirmationResponse> {
    const parsed = this.parseQRCode(qrCode);

    if (parsed.type === 'shelf') {
      const shelf = await this.shelfRepository.findOne({
        where: { qrCode: parsed.code },
      });

      if (!shelf) {
        throw new NotFoundException(`Shelf with QR code ${qrCode} not found`);
      }

      return {
        success: true,
        type: 'shelf',
        id: shelf.id,
        code: shelf.shelfCode,
        name: `Shelf ${shelf.shelfCode}`,
        details: {
          section: shelf.section,
          rowNumber: shelf.rowNumber,
          description: shelf.description,
        },
        message: `Scanned shelf: ${shelf.shelfCode}${shelf.section ? ` (${shelf.section})` : ''}`,
      };
    } else if (parsed.type === 'table') {
      const table = await this.tableRepository.findOne({
        where: { qrCode: parsed.code },
      });

      if (!table) {
        throw new NotFoundException(`Table with QR code ${qrCode} not found`);
      }

      // Use the correct property names from your entity
      return {
        success: true,
        type: 'table',
        id: table.id,
        code: table.tableCode,
        name: `Table ${table.tableCode}`,
        details: {
          tableNumber: table.tableCode,
          description: table.description,
        },
        message: `Scanned reading table: ${table.tableCode}`,
      };
    }
  }
}