import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CopyStatus } from '../enums/copy-status.enum';

export class CreateBookCopyDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  book_id: number;

  // @IsNumber()
  // @IsOptional()
  // @Type(() => Number)
  // location_id?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  call_number?: string;

  @IsOptional()
  @IsEnum(CopyStatus)
  status?: CopyStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  acquisition_date?: Date;

  @IsOptional()
  @IsString()
  notes?: string;
}
