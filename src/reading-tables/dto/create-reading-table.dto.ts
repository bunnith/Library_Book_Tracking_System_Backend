import { IsString, IsOptional, IsInt, Min, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReadingTableDto {
  @ApiProperty({
    example: 'TABLE-01',
    description: 'Unique table code',
    maxLength: 50,
  })
  @IsString()
  @MaxLength(50)
  tableCode: string;

  @ApiProperty({
    example: 'QR-TABLE-01-12345',
    description: 'Unique QR code for the table',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  qrCode: string;

  @ApiPropertyOptional({
    example: 'T1',
    description: 'Table number display',
    maxLength: 10,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  tableNumber?: string;

  @ApiPropertyOptional({
    example: 4,
    description: 'How many people can sit at this table',
    default: 1,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  capacity?: number;

  @ApiPropertyOptional({
    example: 'Large reading table near window',
    description: 'Additional description',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
