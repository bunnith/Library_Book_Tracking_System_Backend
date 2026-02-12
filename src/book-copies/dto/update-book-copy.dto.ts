import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CopyStatus } from '../enums/copy-status.enum';
import { Type } from 'class-transformer';

export class UpdateBookCopyDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  book_id?: number;

  // @IsOptional()
  // @IsNumber()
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

export default UpdateBookCopyDto;
