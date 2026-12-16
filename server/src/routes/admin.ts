export default {
  type: 'admin',
  routes: [
    {
      method: 'GET',
      path: '/items',
      handler: 'recycleBin.find',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'GET',
      path: '/content-types',
      handler: 'recycleBin.contentTypes',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'GET',
      path: '/stats',
      handler: 'recycleBin.stats',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'POST',
      path: '/items/empty',
      handler: 'recycleBin.empty',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'POST',
      path: '/items/bulk-restore',
      handler: 'recycleBin.bulkRestore',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'POST',
      path: '/items/bulk-purge',
      handler: 'recycleBin.bulkPurge',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'POST',
      path: '/items/:id/restore',
      handler: 'recycleBin.restore',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
    {
      method: 'DELETE',
      path: '/items/:id',
      handler: 'recycleBin.purge',
      config: { policies: ['admin::isAuthenticatedAdmin'] },
    },
  ],
};
