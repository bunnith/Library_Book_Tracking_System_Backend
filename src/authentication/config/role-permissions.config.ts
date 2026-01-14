// import { Role } from '../enums/role.enum';
// import { Permission } from '../enums/permission.enum';

// export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
//   [Role.ADMIN]: [
//     // Admins get ALL permissions
//     ...Object.values(Permission),
//   ],

//   [Role.STAFF]: [
//     // User Management (limited)
//     Permission.USERS_VIEW,

//     // Full Book Management
//     Permission.BOOKS_VIEW,
//     Permission.BOOKS_CREATE,
//     Permission.BOOKS_UPDATE,
//     Permission.BOOKS_DELETE,

//     // Full Category Management
//     Permission.CATEGORIES_VIEW,
//     Permission.CATEGORIES_CREATE,
//     Permission.CATEGORIES_UPDATE,
//     Permission.CATEGORIES_DELETE,

//     // Borrowing Management
//     Permission.BORROWINGS_VIEW_ALL,
//     Permission.BORROWINGS_CREATE,
//     Permission.BORROWINGS_APPROVE,
//     Permission.BORROWINGS_RETURN,

//     // Reports
//     Permission.REPORTS_VIEW,
//     Permission.REPORTS_EXPORT,
//   ],

//   [Role.USER]: [
//     // Basic view permissions
//     Permission.BOOKS_VIEW,
//     Permission.CATEGORIES_VIEW,

//     // Own borrowings only
//     Permission.BORROWINGS_VIEW_OWN,
//     Permission.BORROWINGS_CREATE,
//   ],
// };
