'use strict';

/**
 * Reusable query builder for filtering, searching, sorting, field selection
 * and pagination on Mongoose models. Keeps controllers thin and consistent.
 */
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString || {};
    this.filters = {};
  }

  filter(allowed = []) {
    const queryObj = { ...this.queryString };
    ['page', 'sort', 'limit', 'fields', 'search', 'keyword'].forEach((f) => delete queryObj[f]);

    const mongoFilter = {};
    Object.keys(queryObj).forEach((key) => {
      const [field, op] = key.split('__');
      if (allowed.length && !allowed.includes(field)) return;
      const value = queryObj[key];
      if (op && ['gt', 'gte', 'lt', 'lte', 'ne', 'in'].includes(op)) {
        mongoFilter[field] = mongoFilter[field] || {};
        mongoFilter[field][`$${op}`] = op === 'in' ? String(value).split(',') : castNumber(value);
      } else {
        mongoFilter[field] = castNumber(value);
      }
    });

    this.filters = { ...this.filters, ...mongoFilter };
    this.query = this.query.find(mongoFilter);
    return this;
  }

  search(fields = []) {
    const term = this.queryString.search || this.queryString.keyword;
    if (term && fields.length) {
      const regex = { $regex: term, $options: 'i' };
      const or = fields.map((f) => ({ [f]: regex }));
      this.filters.$or = or;
      this.query = this.query.find({ $or: or });
    }
    return this;
  }

  sort(defaultSort = '-createdAt') {
    const sortBy = this.queryString.sort
      ? this.queryString.sort.split(',').join(' ')
      : defaultSort;
    this.query = this.query.sort(sortBy);
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate(defaultLimit = 12, maxLimit = 100) {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    const limit = Math.min(parseInt(this.queryString.limit, 10) || defaultLimit, maxLimit);
    const skip = (page - 1) * limit;
    this.page = page;
    this.limitValue = limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

function castNumber(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value !== '' && !Number.isNaN(Number(value))) return Number(value);
  return value;
}

module.exports = ApiFeatures;
