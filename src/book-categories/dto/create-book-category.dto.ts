import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookCategoryDto {
  @ApiProperty({ description: 'Category name', example: 'Textbooks' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoryname: string;

  @ApiProperty({
    description: 'Category description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Icon type',
    enum: ['preset', 'custom'],
    example: 'preset',
  })
  @IsIn(['preset', 'custom'])
  iconType: 'preset' | 'custom';

  @ApiProperty({
    description: 'Preset icon name (used when iconType = preset)',
    example: 'book',
    required: false,
  })
  @IsOptional()
  @IsString()
  iconValue?: string;
}

export default CreateBookCategoryDto;
