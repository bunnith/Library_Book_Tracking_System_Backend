import { IsString, IsOptional, MaxLength, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookCategoryDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Textbooks',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  categoryname?: string;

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
  @IsString()
  @IsOptional()
  @IsIn(['preset', 'custom'])
  iconType?: 'preset' | 'custom';

  @ApiProperty({
    description: 'Icon value (preset icon name or custom icon URL)',
    example: 'book',
    required: false,
  })
  @IsString()
  @IsOptional()
  iconValue?: string;
}
export default UpdateBookCategoryDto;
