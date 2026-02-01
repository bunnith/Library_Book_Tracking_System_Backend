// src/book-copies/dto/create-book-copy.dto.ts
import { IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookCopyDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'ID of the book this copy belongs to',
  })
  @IsUUID()
  bookId: string;

  @ApiProperty({
    example: 'BOOK-12345678',
    description: 'Unique barcode for this book copy',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  barcode: string;

  @ApiPropertyOptional({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Initial shelf location (optional)',
  })
  @IsUUID()
  @IsOptional()
  currentShelfId?: string;

  @ApiPropertyOptional({
    example: 'First edition copy',
    description: 'Notes about this copy',
  })
  @IsString()
  @IsOptional()
    notes?: string; 
}