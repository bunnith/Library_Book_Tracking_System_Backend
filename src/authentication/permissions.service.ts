// import { Injectable } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { UserPermission } from './entities/user-permission.entity';
// import { Permission } from './enums/permission.enum';
// import { ROLE_PERMISSIONS } from './config/role-permissions.config';
// import { UsersService } from '../../src/users/users.service';

// @Injectable()
// export class PermissionsService {
//   constructor(
//     @InjectRepository(UserPermission)
//     private userPermissionRepository: Repository<UserPermission>,
//     private usersService: UsersService,
//   ) {}

//   /**
//    * Get all effective permissions for a user
//    * Combines role-based permissions + custom permissions
//    */
//   async getUserPermissions(userId: number): Promise<Permission[]> {
//     // Get user's role
//     const user = await this.usersService.getById(userId);

//     // Get default permissions from role
//     const rolePermissions = new Set(ROLE_PERMISSIONS[user.role] || []);

//     // Get custom permissions (overrides)
//     const customPermissions = await this.userPermissionRepository.find({
//       where: { userId },
//     });

//     // Apply custom permissions (can grant or deny)
//     customPermissions.forEach((perm) => {
//       if (perm.isGranted) {
//         rolePermissions.add(perm.permission);
//       } else {
//         rolePermissions.delete(perm.permission); // Explicit denial
//       }
//     });

//     return Array.from(rolePermissions);
//   }

//   /**
//    * Grant a specific permission to a user
//    */
//   async grantPermission(userId: number, permission: Permission) {
//     // Check if already exists
//     const existing = await this.userPermissionRepository.findOne({
//       where: { userId, permission },
//     });

//     if (existing) {
//       existing.isGranted = true;
//       return this.userPermissionRepository.save(existing);
//     }

//     const newPermission = this.userPermissionRepository.create({
//       userId,
//       permission,
//       isGranted: true,
//     });

//     return this.userPermissionRepository.save(newPermission);
//   }

//   /**
//    * Revoke a specific permission from a user
//    */
//   async revokePermission(userId: number, permission: Permission) {
//     const existing = await this.userPermissionRepository.findOne({
//       where: { userId, permission },
//     });

//     if (existing) {
//       existing.isGranted = false;
//       return this.userPermissionRepository.save(existing);
//     }

//     // Create explicit denial
//     const denial = this.userPermissionRepository.create({
//       userId,
//       permission,
//       isGranted: false,
//     });

//     return this.userPermissionRepository.save(denial);
//   }

//   /**
//    * Check if user has a specific permission
//    */
//   async hasPermission(
//     userId: number,
//     permission: Permission,
//   ): Promise<boolean> {
//     const permissions = await this.getUserPermissions(userId);
//     return permissions.includes(permission);
//   }

//   /**
//    * Get all custom permissions for a user (excluding role defaults)
//    */
//   async getCustomPermissions(userId: number) {
//     return this.userPermissionRepository.find({
//       where: { userId },
//     });
//   }

//   /**
//    * Remove all custom permissions for a user (reset to role defaults)
//    */
//   async resetToRoleDefaults(userId: number) {
//     await this.userPermissionRepository.delete({ userId });
//   }
// }
