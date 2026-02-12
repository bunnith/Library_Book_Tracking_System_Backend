import { IsArray, IsNumber, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateBookCopyDto } from './create-book-copy.dto';

export class BulkCreateCopiesDto {
  @IsNumber()
  book_id: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBookCopyDto)
  copies: Omit<CreateBookCopyDto, 'book_id'>[];
}
