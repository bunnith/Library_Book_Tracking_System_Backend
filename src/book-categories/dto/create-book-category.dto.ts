import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsEnum,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum IconType {
  PRESET = 'preset',
  CUSTOM = 'custom',
}

export class CreateBookCategoryDto {
  @ApiProperty({ example: 'Textbooks' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoryName: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: IconType, example: IconType.PRESET })
  @IsEnum(IconType)
  iconType: IconType;

  @ApiProperty({
    required: false,
    example: 'book',
    description: 'Required when iconType = preset',
  })
  @ValidateIf((o) => o.iconType === IconType.PRESET)
  @IsString()
  @IsNotEmpty()
  iconValue?: string;
}
