import type { Core } from '@strapi/strapi';
import { sanitizeAdminUser, sanitizeSnapshot } from '../utils/sanitize';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async find(ctx: any) {
    const { page = 1, pageSize = 10, search, entityUid, sort = 'newest' } = ctx.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSizeNum = Math.max(1, Math.min(100, parseInt(pageSize as string, 10) || 10));

    const where: any = {};

    if (typeof entityUid === 'string' && entityUid.trim()) {
      where.entityUid = entityUid.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      where.title = { $containsi: search.trim() };
    }

    let orderBy: Record<string, 'asc' | 'desc'> = { deletedAt: 'desc' };
    if (sort === 'oldest' || sort === 'expiring') {
      orderBy = { deletedAt: 'asc' };
    } else if (sort === 'title') {
      orderBy = { title: 'asc' };
    }

    const [items, total] = await Promise.all([
      strapi.db.query('plugin::recycle-bin.recycle-bin-item').findMany({
        where,
        populate: ['deletedBy'],
        orderBy,
        offset: (pageNum - 1) * pageSizeNum,
        limit: pageSizeNum,
      }),
      strapi.db.query('plugin::recycle-bin.recycle-bin-item').count({ where }),
    ]);

    const sanitizedItems = (items || []).map((item: any) => ({
      ...item,
      payload: item?.payload ? sanitizeSnapshot(item.payload) : item?.payload,
      deletedBy: item?.deletedBy ? sanitizeAdminUser(item.deletedBy) : item?.deletedBy,
    }));

    ctx.body = {
      data: sanitizedItems,
      meta: {
        pagination: {
          page: pageNum,
          pageSize: pageSizeNum,
          pageCount: Math.ceil(total / pageSizeNum) || 1,
          total,
        },
      },
    };
  },

  async restore(ctx: any) {
    const { id } = ctx.params;
    const numericId = parseInt(id, 10);

    if (isNaN(numericId) || numericId <= 0) {
      return ctx.badRequest('Invalid or missing item ID');
    }

    try {
      await strapi.plugin('recycle-bin').service('restore').restoreItem(numericId);
      ctx.body = { data: { restored: true } };
    } catch (err: any) {
      if (err.message?.includes('not found')) {
        return ctx.notFound(err.message);
      }
      return ctx.badRequest(err.message || 'Failed to restore item');
    }
  },

  async purge(ctx: any) {
    const { id } = ctx.params;
    const numericId = parseInt(id, 10);

    if (isNaN(numericId) || numericId <= 0) {
      return ctx.badRequest('Invalid or missing item ID');
    }

    try {
      await strapi.plugin('recycle-bin').service('restore').purgeItem(numericId);
      ctx.body = { data: { purged: true } };
    } catch (err: any) {
      return ctx.badRequest(err.message || 'Failed to purge item');
    }
  },

  async bulkRestore(ctx: any) {
    const { ids } = ctx.request.body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return ctx.badRequest('Invalid or missing item IDs array');
    }

    const validIds = ids
      .map((id: any) => parseInt(id, 10))
      .filter((id: number) => !isNaN(id) && id > 0);

    if (validIds.length === 0) {
      return ctx.badRequest('No valid item IDs provided');
    }

    try {
      const result = await strapi.plugin('recycle-bin').service('restore').restoreMany(validIds);
      ctx.body = { data: result };
    } catch (err: any) {
      return ctx.badRequest(err.message || 'Failed to bulk restore items');
    }
  },

  async bulkPurge(ctx: any) {
    const { ids } = ctx.request.body || {};

    if (!Array.isArray(ids) || ids.length === 0) {
      return ctx.badRequest('Invalid or missing item IDs array');
    }

    const validIds = ids
      .map((id: any) => parseInt(id, 10))
      .filter((id: number) => !isNaN(id) && id > 0);

    if (validIds.length === 0) {
      return ctx.badRequest('No valid item IDs provided');
    }

    try {
      const result = await strapi.plugin('recycle-bin').service('restore').purgeMany(validIds);
      ctx.body = { data: result };
    } catch (err: any) {
      return ctx.badRequest(err.message || 'Failed to bulk purge items');
    }
  },

  async contentTypes(ctx: any) {
    const rows = await strapi.db.query('plugin::recycle-bin.recycle-bin-item').findMany({
      select: ['entityUid'],
    });

    const uids = Array.from(
      new Set(
        (rows || [])
          .map((row: any) => row?.entityUid)
          .filter((uid: any): uid is string => typeof uid === 'string' && uid.trim().length > 0)
      )
    ).sort();

    const data = uids.map((uid) => {
      const model = typeof strapi.contentType === 'function' ? strapi.contentType(uid as any) : null;
      return {
        uid,
        displayName: model?.info?.displayName || uid,
      };
    });

    ctx.body = { data };
  },

  async stats(ctx: any) {
    const config = strapi.config?.get?.('plugin::recycle-bin') as { retentionDays?: number } | undefined;
    const retentionDays =
      typeof config?.retentionDays === 'number' && config.retentionDays > 0
        ? config.retentionDays
        : 30;

    const expiringThreshold = new Date();
    expiringThreshold.setDate(expiringThreshold.getDate() - Math.max(0, retentionDays - 3));

    const [total, expiringSoon, rows] = await Promise.all([
      strapi.db.query('plugin::recycle-bin.recycle-bin-item').count({ where: {} }),
      strapi.db.query('plugin::recycle-bin.recycle-bin-item').count({
        where: { deletedAt: { $lte: expiringThreshold } },
      }),
      strapi.db.query('plugin::recycle-bin.recycle-bin-item').findMany({
        select: ['entityUid'],
      }),
    ]);

    const contentTypesCount = new Set(
      (rows || [])
        .map((row: any) => row?.entityUid)
        .filter((uid: any): uid is string => typeof uid === 'string' && uid.trim().length > 0)
    ).size;

    ctx.body = {
      data: {
        total,
        expiringSoon,
        contentTypesCount,
        retentionDays,
      },
    };
  },

  async empty(ctx: any) {
    try {
      const result = await strapi.plugin('recycle-bin').service('restore').emptyBin();
      ctx.body = { data: result };
    } catch (err: any) {
      return ctx.badRequest(err.message || 'Failed to empty recycle bin');
    }
  },
});
