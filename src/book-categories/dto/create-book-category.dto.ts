import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookCategoryDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Textbooks',
  })
  @IsOptional()
  icon?: any;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoryname: string;

  @ApiProperty({
    description: 'Category description',
    example: 'Academic textbooks for various subjects',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Icon type: preset or custom',
    enum: ['preset', 'custom'],
    example: 'preset',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsIn(['preset', 'custom'])
  iconType: 'preset' | 'custom';

  @ApiProperty({
    description: 'Preset icon name (required if iconType = preset)',
    example: 'book',
    required: false,
  })
  @IsOptional()
  @IsString()
  iconValue?: string;
}
export default CreateBookCategoryDto;
