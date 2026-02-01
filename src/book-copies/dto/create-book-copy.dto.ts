import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export enum CopyStatus {
  AVAILABLE = 'available',
  BORROWED = 'borrowed',
  MAINTENANCE = 'maintenance',
  LOST = 'lost',
  DAMAGED = 'damaged',
}

export class CreateBookCopyDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  barcode: string;

  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  book_id: number;

  @IsNumber()
  @IsOptional()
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
