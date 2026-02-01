import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookCopyStatus } from '../entities/book-copy.entity';

export class BookCopyLocationDto {
  @ApiProperty({ example: 'shelf' })
  type: 'shelf' | 'table' | 'borrowed' | 'none';

  @ApiPropertyOptional({ example: 'SHELF-A1' })
  code?: string;

  @ApiPropertyOptional({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id?: string;

  @ApiPropertyOptional({ example: 'Fiction' })
  section?: string;
}

export class BookCopyResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  bookId: string;

  @ApiProperty({ example: 'BOOK-12345678' })
  barcode: string;

  @ApiProperty({ enum: BookCopyStatus, example: BookCopyStatus.AVAILABLE })
  status: BookCopyStatus;

  @ApiPropertyOptional({ example: 'First edition copy' })
  notes?: string;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: BookCopyLocationDto })
  currentLocation: BookCopyLocationDto;

  @ApiPropertyOptional()
  book?: {
    id: string;
    title: string;
    author: string;
    isbn?: string;
  };
}