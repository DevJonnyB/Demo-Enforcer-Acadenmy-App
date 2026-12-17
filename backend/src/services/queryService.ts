import { randomUUID } from 'crypto';

import type { FilterQuery } from 'mongoose';

import { getCollectionModel } from '../models/dynamicModel.js';

type Operator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'ilike' | 'is';

type Filter = {
  column: string;
  operator: Operator;
  value: unknown;
};

type QueryOperation = 'select' | 'insert' | 'update' | 'delete';

type QueryPayload = {
  operation: QueryOperation;
  data?: any;
  filters?: Filter[];
  or?: Filter[];
  not?: Filter[];
  orderBy?: Array<{ column: string; ascending: boolean }>;
  limit?: number;
  range?: { from: number; to: number };
  single?: 'single' | 'maybe' | 'none';
  count?: boolean;
};

const buildFilter = (filters: Filter[] = []) => {
  const query: FilterQuery<any> = {};
  for (const filter of filters) {
    switch (filter.operator) {
      case 'eq':
        query[filter.column] = filter.value;
        break;
      case 'neq':
        query[filter.column] = { $ne: filter.value };
        break;
      case 'gt':
        query[filter.column] = { $gt: filter.value };
        break;
      case 'gte':
        query[filter.column] = { $gte: filter.value };
        break;
      case 'lt':
        query[filter.column] = { $lt: filter.value };
        break;
      case 'lte':
        query[filter.column] = { $lte: filter.value };
        break;
      case 'ilike':
        if (typeof filter.value === 'string') {
          const escaped = filter.value.replace(/([.+^${}()|[\]\\])/g, '\\$1');
          const pattern = escaped.replace(/%/g, '.*').replace(/_/g, '.');
          query[filter.column] = { $regex: pattern, $options: 'i' };
        }
        break;
      case 'is':
        if (filter.value === 'null') {
          query[filter.column] = { $in: [null, undefined] };
        }
        break;
    }
  }
  return query;
};

const applyQueryOptions = (mongoQuery: any, payload: QueryPayload) => {
  if (payload.orderBy?.length) {
    const sort: Record<string, 1 | -1> = {};
    payload.orderBy.forEach((order) => {
      sort[order.column] = order.ascending ? 1 : -1;
    });
    mongoQuery.sort(sort);
  }

  if (payload.range) {
    mongoQuery.skip(payload.range.from);
    mongoQuery.limit(payload.range.to - payload.range.from + 1);
  } else if (payload.limit) {
    mongoQuery.limit(payload.limit);
  }

  return mongoQuery;
};

export const executeQuery = async (table: string, payload: QueryPayload) => {
  const Model = getCollectionModel(table);

  const filters = buildFilter(payload.filters);
  let query = Model.find(filters);

  if (payload.or?.length) {
    const orFilters = payload.or.map((filter) => buildFilter([filter]));
    query = Model.find({ $and: [filters, { $or: orFilters }] });
  }

  if (payload.not?.length) {
    const notFilter = payload.not.map((filter) => buildFilter([filter]));
    query = Model.find({
      $and: [filters, ...notFilter.map((nf) => ({ $nor: [nf] }))],
    });
  }

  const countPromise = payload.count ? query.clone().countDocuments() : null;
  const preparedQuery = applyQueryOptions(query, payload);

  switch (payload.operation) {
    case 'select': {
      if (payload.single === 'single') {
        const result = await preparedQuery.findOne();
        if (!result) {
          return { data: null, error: { message: 'No rows' } };
        }
        return { data: result.toJSON(), error: null };
      }

      if (payload.single === 'maybe') {
        const result = await preparedQuery.findOne();
        return { data: result ? result.toJSON() : null, error: null };
      }

      const results = await preparedQuery.exec();
      const count = countPromise ? await countPromise : undefined;
      return { data: results.map((item: any) => item.toJSON()), error: null, count };
    }
    case 'insert': {
      const rows = Array.isArray(payload.data) ? payload.data : [payload.data];
      const inserted = await Model.insertMany(
        rows.map((row) => ({
          id: row.id ?? randomUUID(),
          ...row,
        })),
      );
      const data = inserted.map((item: any) => item.toJSON());
      if (payload.single === 'single' || payload.single === 'maybe') {
        return { data: data[0] ?? null, error: null };
      }
      return { data, error: null };
    }
    case 'update': {
      const update = payload.data ?? {};
      const result = await Model.updateMany(filters, { $set: update });
      if (payload.single === 'single' || payload.single === 'maybe') {
        const updated = await Model.findOne(filters);
        return { data: updated ? updated.toJSON() : null, error: null };
      }
      return { data: { count: result.modifiedCount }, error: null };
    }
    case 'delete': {
      const result = await Model.deleteMany(filters);
      if (payload.single === 'single' || payload.single === 'maybe') {
        return { data: null, error: null };
      }
      return { data: { count: result.deletedCount }, error: null };
    }
    default:
      return { data: null, error: { message: 'Unsupported operation' } };
  }
};
