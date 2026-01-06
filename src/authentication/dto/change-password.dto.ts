import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Enter Current password',
    example: 'oldPassword123',
  })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({
    description: 'New password (minimum 7 characters)',
    example: 'newPassword123',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(7)
  newPassword: string;
}

export default ChangePasswordDto;
