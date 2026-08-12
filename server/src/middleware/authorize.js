'use strict';

const ApiError = require('../utils/ApiError');
const { ROLE_PERMISSIONS } = require('../config/rbac');

/**
 * Role-based access control. Allow only the listed roles.
 * @param  {...string} roles
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized('Authentication required'));
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    return next();
  };
}

/**
 * Permission-based access control (fine-grained). Requires ALL listed permissions.
 * @param  {...string} permissions
 */
function requirePermissions(...permissions) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized('Authentication required'));
    const granted = ROLE_PERMISSIONS[req.user.role] || [];
    const hasAll = permissions.every((p) => granted.includes('*') || granted.includes(p));
    if (!hasAll) {
      return next(ApiError.forbidden('Insufficient permissions'));
    }
    return next();
  };
}

module.exports = { authorize, requirePermissions };
