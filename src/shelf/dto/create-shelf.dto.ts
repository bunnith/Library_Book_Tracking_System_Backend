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

  @ApiPropertyOptional({
    example: 'QR-SHELF-A1-12345',
    description: 'QR code (auto-generated if not provided)',
    maxLength: 255,
  })
  @IsString()
  @IsOptional() // Make it optional
  @MaxLength(255)
  qrCode?: string;

  @ApiPropertyOptional({
    example: 'Fiction',
    description: 'Section name',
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
  })
  @IsString()
  @IsOptional()
  description?: string;
}