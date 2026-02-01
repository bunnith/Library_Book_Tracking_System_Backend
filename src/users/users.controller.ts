import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  ClassSerializerInterceptor,
  UseGuards,
  Req,
  UploadedFile,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import type RequestWithUser from '../authentication/requestWithUser.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { RolesGuard } from '../authentication/guards/roles.guard';
import { Roles } from '../authentication/decorators/roles.decorator';
import { Role } from '../authentication/enums/role.enum';
import { UpdateProfileDto } from './dto/update-profile.dto';

// class UpdateProfileDto {
//   name?: string;
//   phoneNumber?: string;
//   address?: string;
// }

@ApiTags('Users')
@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthenticationGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @ApiOperation({ summary: 'Get user by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthenticationGuard)
  @Get(':id')
  async getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getById(id);
  }

  @ApiOperation({ summary: 'Update user profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthenticationGuard)
  @Patch('me')
  async updateProfile(
    @Req() request: RequestWithUser,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const updatedUser = await this.usersService.updateProfile(
      request.user.id,
      updateProfileDto,
    );

    return {
      message: 'Profile updated successfully',
      user: updatedUser,
    };
  }

  @ApiOperation({ summary: 'Upload avatar' })
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseGuards(JwtAuthenticationGuard)
  @Post('avatar')
  @UseInterceptors(FileInterceptor('file'))
  async addAvatar(
    @Req() request: RequestWithUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.addAvatar(
      request.user.id,
      file.buffer,
      file.originalname,
    );
  }

  @ApiOperation({ summary: 'Delete avatar' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthenticationGuard)
  @Delete('avatar')
  async deleteAvatar(@Req() request: RequestWithUser) {
    await this.usersService.deleteAvatar(request.user.id);
    return {
      message: 'Avatar deleted successfully',
    };
  }

  @ApiOperation({ summary: 'Upload local avatar' })
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthenticationGuard)
  @Post('local-avatar')
  @UseInterceptors(FileInterceptor('file'))
  async addLocalAvatar(
    @Req() request: RequestWithUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.addLocalAvatar(request.user.id, {
      filename: file.originalname,
      path: file.path,
      mimetype: file.mimetype,
    });
  }

  @ApiOperation({ summary: 'Delete local avatar' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthenticationGuard)
  @Delete('local-avatar')
  async deleteLocalAvatar(@Req() request: RequestWithUser) {
    await this.usersService.deleteLocalAvatar(request.user.id);
    return {
      message: 'Local avatar deleted successfully',
    };
  }
}
