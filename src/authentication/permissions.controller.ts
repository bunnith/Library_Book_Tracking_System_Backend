// import {
//   Controller,
//   Get,
//   Post,
//   Delete,
//   Body,
//   Param,
//   UseGuards,
//   ParseIntPipe,
//   HttpCode,
//   HttpStatus,
// } from '@nestjs/common';
// // import { PermissionsService } from './permissions.service';
// import JwtAuthenticationGuard from './jwt-auth/jwt-authentication.guard';
// import { RolesGuard } from './guards/roles.guard';
// import { Roles } from './decorators/roles.decorator';
// import { Role } from './enums/role.enum';
// import { Permission } from './enums/permission.enum';
// import {
//   ApiBearerAuth,
//   ApiTags,
//   ApiOperation,
//   ApiParam,
// } from '@nestjs/swagger';

// @ApiTags('permissions')
// @Controller('permissions')
// @UseGuards(JwtAuthenticationGuard, RolesGuard)
// @Roles(Role.ADMIN) // Only admins can manage permissions
// @ApiBearerAuth()
// export class PermissionsController {
//   constructor(private readonly permissionsService: PermissionsService) {}

//   @Get('user/:userId')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Get all permissions for a user (ADMIN only)' })
//   @ApiParam({ name: 'userId', description: 'User ID', type: 'number' })
//   async getUserPermissions(@Param('userId', ParseIntPipe) userId: number) {
//     const permissions =
//       await this.permissionsService.getUserPermissions(userId);
//     const customPermissions =
//       await this.permissionsService.getCustomPermissions(userId);

//     return {
//       message: 'User permissions retrieved successfully',
//       data: {
//         userId,
//         effectivePermissions: permissions,
//         customPermissions,
//       },
//     };
//   }

//   @Get('available')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Get all available permissions' })
//   async getAvailablePermissions() {
//     return {
//       message: 'Available permissions retrieved successfully',
//       data: Object.values(Permission),
//     };
//   }

//   @Post('grant')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Grant a permission to a user (ADMIN only)' })
//   async grantPermission(
//     @Body() body: { userId: number; permission: Permission },
//   ) {
//     await this.permissionsService.grantPermission(body.userId, body.permission);

//     return {
//       message: 'Permission granted successfully',
//       data: {
//         userId: body.userId,
//         permission: body.permission,
//         action: 'granted',
//       },
//     };
//   }

//   @Delete('revoke')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Revoke a permission from a user (ADMIN only)' })
//   async revokePermission(
//     @Body() body: { userId: number; permission: Permission },
//   ) {
//     await this.permissionsService.revokePermission(
//       body.userId,
//       body.permission,
//     );

//     return {
//       message: 'Permission revoked successfully',
//       data: {
//         userId: body.userId,
//         permission: body.permission,
//         action: 'revoked',
//       },
//     };
//   }

//   @Post('reset/:userId')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({
//     summary: 'Reset user permissions to role defaults (ADMIN only)',
//   })
//   @ApiParam({ name: 'userId', description: 'User ID', type: 'number' })
//   async resetToDefaults(@Param('userId', ParseIntPipe) userId: number) {
//     await this.permissionsService.resetToRoleDefaults(userId);

//     return {
//       message: 'User permissions reset to role defaults',
//       data: { userId },
//     };
//   }

//   @Get('check/:userId/:permission')
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ summary: 'Check if user has a specific permission' })
//   @ApiParam({ name: 'userId', description: 'User ID', type: 'number' })
//   @ApiParam({ name: 'permission', description: 'Permission', type: 'string' })
//   async checkPermission(
//     @Param('userId', ParseIntPipe) userId: number,
//     @Param('permission') permission: Permission,
//   ) {
//     const hasPermission = await this.permissionsService.hasPermission(
//       userId,
//       permission,
//     );

//     return {
//       message: 'Permission check completed',
//       data: {
//         userId,
//         permission,
//         hasPermission,
//       },
//     };
//   }
// }
