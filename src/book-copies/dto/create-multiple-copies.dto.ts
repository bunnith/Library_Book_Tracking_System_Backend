import {
  IsNumber,
  IsOptional,
  IsEnum,
  IsString,
  IsDate,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CopyStatus } from '../enums/copy-status.enum';

export class CreateMultipleCopiesDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  book_id: number;

  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  quantity: number;

  @IsOptional()
  @IsString()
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
