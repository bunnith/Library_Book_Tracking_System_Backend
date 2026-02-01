// src/borrowings/dto/borrow-by-barcode.dto.ts
import { IsString, IsUUID, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BorrowByBarcodeDto {
  @ApiProperty({
    example: 'BOOK-12345678',
    description: 'Book barcode (scanned)',
  })
  @IsString()
  barcode: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'User ID who is borrowing',
  })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({
    example: 14,
    description: 'Number of days to borrow (default: 14)',
    default: 14,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  borrowDays?: number;

  @ApiPropertyOptional({
    example: 'Student requested extended period',
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

