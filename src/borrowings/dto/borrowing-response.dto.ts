// src/borrowings/dto/borrowing-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BorrowingStatus } from '../entities/borrowing.entity';

export class BorrowingResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  bookCopyId: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  userId: string;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  borrowedAt: Date;

  @ApiProperty({ example: '2024-02-10' })
  dueDate: Date;

  @ApiPropertyOptional({ example: '2024-02-08T14:30:00.000Z' })
  returnedAt?: Date;

  @ApiProperty({ enum: BorrowingStatus, example: BorrowingStatus.ACTIVE })
  status: BorrowingStatus;

  @ApiPropertyOptional({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  returnedToShelfId?: string;

  @ApiPropertyOptional({ example: 'Extended borrowing period' })
  notes?: string;

  @ApiProperty({ example: '2024-01-27T10:00:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional()
  bookCopy?: {
    id: string;
    barcode: string;
    book: {
      title: string;
      author: string;
      isbn?: string;
    };
  };

  @ApiPropertyOptional()
  user?: {
    id: string;
    fullName: string;
    email?: string;
  };

  @ApiPropertyOptional({ example: 2, description: 'Days until due (negative if overdue)' })
  daysUntilDue?: number;

  @ApiPropertyOptional({ example: false })
  isOverdue?: boolean;
}