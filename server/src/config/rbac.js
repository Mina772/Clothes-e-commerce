'use strict';

/**
 * Role & permission matrix for Role Based Access Control (RBAC).
 * Roles: customer < manager < admin. Admin holds the wildcard permission.
 */
const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  MANAGER: 'manager',
  ADMIN: 'admin',
});

const PERMISSIONS = Object.freeze({
  PRODUCT_READ: 'product:read',
  PRODUCT_WRITE: 'product:write',
  PRODUCT_DELETE: 'product:delete',
  ORDER_READ_ALL: 'order:read:all',
  ORDER_UPDATE: 'order:update',
  CATEGORY_WRITE: 'category:write',
  BRAND_WRITE: 'brand:write',
  COUPON_WRITE: 'coupon:write',
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  REPORT_READ: 'report:read',
});

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.ADMIN]: ['*'],
  [ROLES.MANAGER]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_WRITE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.ORDER_READ_ALL,
    PERMISSIONS.ORDER_UPDATE,
    PERMISSIONS.CATEGORY_WRITE,
    PERMISSIONS.BRAND_WRITE,
    PERMISSIONS.COUPON_WRITE,
    PERMISSIONS.REPORT_READ,
  ],
  [ROLES.CUSTOMER]: [PERMISSIONS.PRODUCT_READ],
});

module.exports = { ROLES, PERMISSIONS, ROLE_PERMISSIONS };
