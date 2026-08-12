'use strict';

const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const idParam = {
  params: z.object({ id: objectId }),
};

const listQuery = {
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(12),
      sort: z.string().optional(),
      fields: z.string().optional(),
      search: z.string().optional(),
      keyword: z.string().optional(),
    })
    .passthrough(),
};

module.exports = { objectId, idParam, listQuery };
