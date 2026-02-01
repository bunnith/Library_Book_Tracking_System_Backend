// src/shelf/dto/shelf-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ShelfResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'SHELF-A1' })
  shelfCode: string;

  @ApiProperty({ example: 'QR-SHELF-A1-12345' })
  qrCode: string;

  @ApiPropertyOptional({ example: 'Fiction' })
  section?: string;

  @ApiPropertyOptional({ example: 'A' })
  rowNumber?: string;

  @ApiPropertyOptional({ example: 'Fiction section, row A, shelf 1' })
  description?: string;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: 25, description: 'Number of books on this shelf' })
  bookCount?: number;
}