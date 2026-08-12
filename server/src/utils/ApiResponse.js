'use strict';

/**
 * Standardized success response envelope.
 * Every controller returns data through this helper for a consistent API contract.
 */
function success(res, { statusCode = 200, message = 'Success', data = null, meta = undefined } = {}) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}

/**
 * Build pagination metadata.
 */
function paginate({ page, limit, total }) {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

module.exports = { success, paginate };
