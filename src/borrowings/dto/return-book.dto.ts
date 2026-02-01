// src/borrowings/dto/return-book.dto.ts
import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReturnBookDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Shelf ID where the book is being returned',
  })
  @IsUUID()
  shelfId: string;
}