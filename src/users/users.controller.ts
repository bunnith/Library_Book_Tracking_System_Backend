import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import JwtAuthenticationGuard from '../authentication/jwt-auth/jwt-authentication.guard';
import type RequestWithUser from '../authentication/requestWithUser.interface';
import LocalFilesInterceptor from '../localFiles/localFiles.interceptor';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import FileUploadDto from './dto/fileUpload.dto';
import { Roles } from 'src/authentication/decorators/roles.decorator';
import UpdateRoleDto from 'src/authentication/dto/updateRole.dto';
import { Role } from 'src/authentication/enums/role.enum';
import { RolesGuard } from '../authentication/guards/roles.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('avatar')
  @UseGuards(JwtAuthenticationGuard)
  @UseInterceptors(
    LocalFilesInterceptor({
      fieldName: 'file',
      path: '/avatars',
      fileFilter: (request, file, callback) => {
        if (!file.mimetype.includes('image')) {
          return callback(
            new BadRequestException('Provide a valid image'),
            false,
          );
        }
        callback(null, true);
      },
      limits: {
        fileSize: Math.pow(1024, 2), // 1MB
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'A new avatar for the user',
    type: FileUploadDto,
  })
  async addAvatar(
    @Req() request: RequestWithUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.addAvatar(request.user.id, {
      path: file.path,
      filename: file.originalname,
      mimetype: file.mimetype,
    });
  }

  // Admin-only endpoints

  @Get()
  @UseGuards(JwtAuthenticationGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Get(':id')
  @UseGuards(JwtAuthenticationGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  async getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getById(id);
  }

  @Patch(':id/role')
  @UseGuards(JwtAuthenticationGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  async updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
    @Req() request: RequestWithUser,
  ) {
    // Prevent admin from changing their own role
    if (id === request.user.id) {
      throw new BadRequestException('You cannot change your own role');
    }

    return this.usersService.updateUserRole(id, updateRoleDto.role);
  }
}
