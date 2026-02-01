import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CopyStatus } from './create-book-copy.dto';
import { Type } from 'class-transformer';

export class UpdateBookCopyDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  barcode?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  book_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  location_id?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  call_number?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsEnum(CopyStatus)
  status?: CopyStatus;
}

export default UpdateBookCopyDto;
