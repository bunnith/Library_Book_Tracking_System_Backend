// src/borrowings/dto/create-borrowing.dto.ts
import { IsUUID, IsDateString, IsOptional, IsString, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBorrowingDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Book copy ID (or use barcode endpoint)',
  })
  @IsUUID()
  bookCopyId: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'User ID who is borrowing',
  })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({
    example: 14,
    description: 'Number of days to borrow (default: 14)',
    default: 14,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  borrowDays?: number;

  @ApiPropertyOptional({
    example: 'Student requested extended period',
    description: 'Additional notes',
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
