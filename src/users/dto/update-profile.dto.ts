import { IsOptional, IsString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  address?: {
    street?: string;
    city?: string;
    country?: string;
  };
}
export default UpdateProfileDto;
