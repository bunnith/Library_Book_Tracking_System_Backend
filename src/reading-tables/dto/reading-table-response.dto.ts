// src/reading-tables/dto/reading-table-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReadingTableResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'TABLE-01' })
  tableCode: string;

  @ApiProperty({ example: 'QR-TABLE-01-12345' })
  qrCode: string;

  @ApiPropertyOptional({ example: 'T1' })
  tableNumber?: string;

  @ApiProperty({ example: 4 })
  capacity: number;

  @ApiPropertyOptional({ example: 'Large reading table near window' })
  description?: string;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: 3, description: 'Number of books currently at this table' })
  bookCount?: number;
}