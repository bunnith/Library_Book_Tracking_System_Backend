import { IsEnum, IsNotEmpty } from 'class-validator';
import { Role } from '../enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRoleDto {
  @ApiProperty({
    enum: Role,
    description: 'New role for the user',
    example: Role.STAFF,
  })
  @IsEnum(Role)
  @IsNotEmpty()
  role: Role;
}

export default UpdateRoleDto;
