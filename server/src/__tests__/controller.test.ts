import controllerFactory from '../controllers/recycle-bin';

describe('Recycle Bin Controller', () => {
  let mockStrapi: any;
  let controller: ReturnType<typeof controllerFactory>;
  let mockDbQuery: any;
  let mockRestoreService: any;

  beforeEach(() => {
    mockDbQuery = {
      findMany: jest.fn().mockResolvedValue([
        { id: 1, title: 'Deleted Item 1', entityUid: 'api::article.article' },
      ]),
      count: jest.fn().mockResolvedValue(1),
    };

    mockRestoreService = {
      restoreItem: jest.fn().mockResolvedValue({ success: true }),
      purgeItem: jest.fn().mockResolvedValue({ id: 1 }),
      restoreMany: jest.fn().mockResolvedValue({ success: true, count: 2, restored: [1, 2], errors: [] }),
      purgeMany: jest.fn().mockResolvedValue({ success: true, count: 2 }),
      emptyBin: jest.fn().mockResolvedValue({ success: true, count: 5 }),
    };

    mockStrapi = {
      db: {
        query: jest.fn().mockReturnValue(mockDbQuery),
      },
      plugin: jest.fn().mockReturnValue({
        service: jest.fn().mockReturnValue(mockRestoreService),
      }),
    };

    controller = controllerFactory({ strapi: mockStrapi });
  });

  describe('find', () => {
    it('should return items with default pagination', async () => {
      const ctx: any = { query: {} };
      await controller.find(ctx);

      expect(mockDbQuery.findMany).toHaveBeenCalledWith({
        where: {},
        populate: ['deletedBy'],
        orderBy: { deletedAt: 'desc' },
        offset: 0,
        limit: 10,
      });

      expect(ctx.body).toEqual({
        data: [{ id: 1, title: 'Deleted Item 1', entityUid: 'api::article.article' }],
        meta: {
          pagination: {
            page: 1,
            pageSize: 10,
            pageCount: 1,
            total: 1,
          },
        },
      });
    });

    it('should sanitize and clamp pageSize to maximum 100', async () => {
      const ctx: any = { query: { page: '2', pageSize: '500' } };
      await controller.find(ctx);

      expect(mockDbQuery.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          offset: 100, // (2 - 1) * 100
          limit: 100,
        })
      );
      expect(ctx.body.meta.pagination.pageSize).toBe(100);
    });

    it('should apply sanitized search and entityUid filters', async () => {
      const ctx: any = {
        query: { search: '  keyword  ', entityUid: 'api::blog.blog' },
      };
      await controller.find(ctx);

      expect(mockDbQuery.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            entityUid: 'api::blog.blog',
            title: { $containsi: 'keyword' },
          },
        })
      );
    });

    it('should ignore non-string search input to prevent query manipulation', async () => {
      const ctx: any = {
        query: { search: { $gt: '' }, entityUid: ['invalid'] },
      };
      await controller.find(ctx);

      expect(mockDbQuery.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
        })
      );
    });

    it('should sanitize createdBy, password hashes, and sensitive fields from returned items', async () => {
      mockDbQuery.findMany.mockResolvedValue([
        {
          id: 1,
          title: 'Article 1',
          entityUid: 'api::article.article',
          payload: [
            {
              title: 'Article 1',
              createdBy: { id: 1, email: 'admin@test.com', password: '$2a$10$hash' },
              updatedBy: { id: 1, password: '$2a$10$hash' },
            },
          ],
          deletedBy: {
            id: 1,
            firstname: 'Kaushik',
            lastname: 'Patil',
            email: 'admin@test.com',
            password: '$2a$10$hash',
            resetPasswordToken: 'secret',
          },
        },
      ]);

      const ctx: any = { query: {} };
      await controller.find(ctx);

      expect(ctx.body.data[0].payload[0]).toEqual({ title: 'Article 1' });
      expect(ctx.body.data[0].deletedBy).toEqual({
        id: 1,
        firstname: 'Kaushik',
        lastname: 'Patil',
        email: 'admin@test.com',
      });
    });
  });

  describe('restore', () => {
    it('should restore item successfully with valid numeric ID', async () => {
      const ctx: any = {
        params: { id: '5' },
        body: null,
      };

      await controller.restore(ctx);

      expect(mockRestoreService.restoreItem).toHaveBeenCalledWith(5);
      expect(ctx.body).toEqual({ data: { restored: true } });
    });

    it('should return badRequest on invalid ID', async () => {
      const ctx: any = {
        params: { id: 'abc' },
        badRequest: jest.fn(),
      };

      await controller.restore(ctx);

      expect(ctx.badRequest).toHaveBeenCalledWith('Invalid or missing item ID');
      expect(mockRestoreService.restoreItem).not.toHaveBeenCalled();
    });

    it('should return notFound when restoreService throws not found error', async () => {
      mockRestoreService.restoreItem.mockRejectedValue(
        new Error('Item not found in recycle bin')
      );

      const ctx: any = {
        params: { id: '10' },
        notFound: jest.fn(),
      };

      await controller.restore(ctx);

      expect(ctx.notFound).toHaveBeenCalledWith('Item not found in recycle bin');
    });
  });

  describe('purge', () => {
    it('should purge item successfully with valid ID', async () => {
      const ctx: any = {
        params: { id: '3' },
        body: null,
      };

      await controller.purge(ctx);

      expect(mockRestoreService.purgeItem).toHaveBeenCalledWith(3);
      expect(ctx.body).toEqual({ data: { purged: true } });
    });

    it('should return badRequest on invalid ID', async () => {
      const ctx: any = {
        params: { id: '-1' },
        badRequest: jest.fn(),
      };

      await controller.purge(ctx);

      expect(ctx.badRequest).toHaveBeenCalledWith('Invalid or missing item ID');
      expect(mockRestoreService.purgeItem).not.toHaveBeenCalled();
    });
  });

  describe('bulkRestore', () => {
    it('should restore multiple items successfully with valid IDs', async () => {
      const ctx: any = {
        request: { body: { ids: [1, 2] } },
        body: null,
      };

      await controller.bulkRestore(ctx);

      expect(mockRestoreService.restoreMany).toHaveBeenCalledWith([1, 2]);
      expect(ctx.body).toEqual({
        data: { success: true, count: 2, restored: [1, 2], errors: [] },
      });
    });

    it('should reject invalid or non-array IDs', async () => {
      const ctx: any = {
        request: { body: { ids: 'invalid' } },
        badRequest: jest.fn(),
      };

      await controller.bulkRestore(ctx);

      expect(ctx.badRequest).toHaveBeenCalledWith('Invalid or missing item IDs array');
    });

    it('should reject array with no positive numeric IDs', async () => {
      const ctx: any = {
        request: { body: { ids: [-1, 0, 'abc'] } },
        badRequest: jest.fn(),
      };

      await controller.bulkRestore(ctx);

      expect(ctx.badRequest).toHaveBeenCalledWith('No valid item IDs provided');
    });
  });

  describe('bulkPurge', () => {
    it('should purge multiple items successfully with valid IDs', async () => {
      const ctx: any = {
        request: { body: { ids: [1, 2, 3] } },
        body: null,
      };

      await controller.bulkPurge(ctx);

      expect(mockRestoreService.purgeMany).toHaveBeenCalledWith([1, 2, 3]);
      expect(ctx.body).toEqual({ data: { success: true, count: 2 } });
    });

    it('should reject invalid or empty IDs array', async () => {
      const ctx: any = {
        request: { body: { ids: [] } },
        badRequest: jest.fn(),
      };

      await controller.bulkPurge(ctx);

      expect(ctx.badRequest).toHaveBeenCalledWith('Invalid or missing item IDs array');
    });
  });

  describe('contentTypes', () => {
    it('should return deduplicated sorted content types with display names', async () => {
      mockDbQuery.findMany.mockResolvedValue([
        { entityUid: 'api::note.note' },
        { entityUid: 'api::article.article' },
        { entityUid: 'api::note.note' },
      ]);
      mockStrapi.contentType = jest.fn((uid: string) => {
        if (uid === 'api::article.article') return { info: { displayName: 'Article' } };
        return null;
      });

      const ctx: any = {};
      await controller.contentTypes(ctx);

      expect(mockDbQuery.findMany).toHaveBeenCalledWith({ select: ['entityUid'] });
      expect(ctx.body).toEqual({
        data: [
          { uid: 'api::article.article', displayName: 'Article' },
          { uid: 'api::note.note', displayName: 'api::note.note' },
        ],
      });
    });
  });

  describe('stats', () => {
    it('should return recycle bin metrics and retentionDays', async () => {
      mockStrapi.config = { get: jest.fn().mockReturnValue({ retentionDays: 14 }) };
      mockDbQuery.count.mockResolvedValueOnce(8).mockResolvedValueOnce(2);
      mockDbQuery.findMany.mockResolvedValue([
        { entityUid: 'api::article.article' },
        { entityUid: 'api::note.note' },
        { entityUid: 'api::article.article' },
      ]);

      const ctx: any = {};
      await controller.stats(ctx);

      expect(ctx.body).toEqual({
        data: {
          total: 8,
          expiringSoon: 2,
          contentTypesCount: 2,
          retentionDays: 14,
        },
      });
    });
  });

  describe('empty', () => {
    it('should call emptyBin and return result', async () => {
      const ctx: any = {};
      await controller.empty(ctx);

      expect(mockRestoreService.emptyBin).toHaveBeenCalled();
      expect(ctx.body).toEqual({ data: { success: true, count: 5 } });
    });
  });
});
