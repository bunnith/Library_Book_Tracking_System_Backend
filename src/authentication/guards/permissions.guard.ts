// import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { Permission } from '../enums/permission.enum';
// import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
// // import { PermissionsService } from '../permissions.service';

// @Injectable()
// export class PermissionsGuard implements CanActivate {
//   constructor(
//     private reflector: Reflector,
//     // private permissionsService: PermissionsService,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
//       PERMISSIONS_KEY,
//       [context.getHandler(), context.getClass()],
//     );

//     if (!requiredPermissions) {
//       return true; // No permissions required
//     }

//     const { user } = context.switchToHttp().getRequest();

//     if (!user) {
//       return false;
//     }

//     // Get user's effective permissions (role + custom permissions)
//     // const userPermissions = await this.permissionsService.getUserPermissions(
//     //   user.id,
//     // );

//     // Check if user has ALL required permissions
// //     return requiredPermissions.every((permission) =>
// //       userPermissions.includes(permission),
// //     );
// //   }
// // }
