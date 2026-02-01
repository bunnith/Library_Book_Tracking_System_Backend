// src/shelf/dto/create-shelf.dto.ts
import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateShelfDto {
  @ApiProperty({
    example: 'SHELF-A1',
    description: 'Unique shelf code',
    maxLength: 50,
  })
  @IsString()
  @MaxLength(50)
  shelfCode: string;

  @ApiProperty({
    example: 'QR-SHELF-A1-12345',
    description: 'Unique QR code for the shelf',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  qrCode: string;

  @ApiPropertyOptional({
    example: 'Fiction',
    description: 'Section name (Fiction, Science, History, etc.)',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  section?: string;

  @ApiPropertyOptional({
    example: 'A',
    description: 'Row number or letter',
    maxLength: 10,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  rowNumber?: string;

  @ApiPropertyOptional({
    example: 'Fiction section, row A, shelf 1',
    description: 'Additional description',
  })
  @IsString()
  @IsOptional()
  description?: string;
}