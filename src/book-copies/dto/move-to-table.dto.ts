// src/book-copies/dto/move-to-table.dto.ts
import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MoveToTableDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Reading table ID to move the book to',
  })
  @IsUUID()
  tableId: string;
}
