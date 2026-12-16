import React, { useState, useEffect, useCallback } from 'react';
import {
  Main,
  Typography,
  Button,
  Flex,
  Searchbar,
  Box,
  Checkbox,
  SingleSelect,
  SingleSelectOption,
  Pagination,
  PreviousLink,
  PageLink,
  NextLink,
  Dots,
} from '@strapi/design-system';
import { ArrowClockwise, Eye, Trash, WarningCircle } from '@strapi/icons';
import { useFetchClient } from '@strapi/strapi/admin';
import {
  notifySnapshotDeleted,
  notifyConfirmPurge,
  notifyConfirmBulkPurge,
  notifyError,
  notifyRestored,
} from '../components/CustomNotification';
import {
  PageWrapper,
  TopHeader,
  HeaderLeft,
  HeaderIconBox,
  TitleRow,
  PageTitle,
  CountPill,
  HeaderSubtitle,
  EmptyBinButton,
  MetricsGrid,
  MetricCard,
  MetricLabel,
  MetricValueRow,
  MetricValue,
  MetricHint,
  Toolbar,
  SearchWrapper,
  FilterGroup,
  BulkBar,
  BulkCountBadge,
  TableCard,
  TableScroll,
  StyledTable,
  StyledThead,
  StyledRow,
  TitleButton,
  ItemTitleText,
  ItemSubText,
  TypeBadge,
  getTypePalette,
  DatePrimary,
  ExpiryText,
  AuthorCell,
  AvatarCircle,
  RestorePillButton,
  PreviewIconButton,
  PurgeIconButton,
  EmptyStateBox,
  EmptyIconWrap,
  TableFooter,
  ModalOverlay,
  ModalCard,
} from '../components/RecycleBinStyles';
import {
  ItemInspectorModal,
  InspectableItem,
  getDaysRemaining,
  getAuthorDisplay,
} from '../components/ItemInspectorModal';

interface ContentTypeOption {
  uid: string;
  displayName: string;
}

interface PaginationMeta {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

interface StatsMeta {
  total: number;
  expiringSoon: number;
  contentTypesCount: number;
  retentionDays: number;
}

const getVisiblePages = (current: number, total: number): (number | 'dots-left' | 'dots-right')[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'dots-left' | 'dots-right')[] = [1];
  if (current > 3) pages.push('dots-left');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('dots-right');
  pages.push(total);
  return pages;
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return 'SY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getSlugOrDocId = (item: InspectableItem): string => {
  const firstPayload = Array.isArray(item.payload) ? item.payload[0] : item.payload;
  if (firstPayload && typeof firstPayload === 'object' && 'slug' in firstPayload) {
    const slug = (firstPayload as { slug?: unknown }).slug;
    if (typeof slug === 'string' && slug.trim()) {
      return `/${slug.trim()}`;
    }
  }
  return item.recordDocumentId;
};

const HomePage = () => {
  const [items, setItems] = useState<InspectableItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [entityUid, setEntityUid] = useState('');
  const [sort, setSort] = useState('newest');
  const [contentTypes, setContentTypes] = useState<ContentTypeOption[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 10,
    pageCount: 1,
    total: 0,
  });
  const [stats, setStats] = useState<StatsMeta>({
    total: 0,
    expiringSoon: 0,
    contentTypesCount: 0,
    retentionDays: 30,
  });
  const [loading, setLoading] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<InspectableItem | null>(null);
  const [showEmptyModal, setShowEmptyModal] = useState(false);
  const { get, post, del } = useFetchClient();

  const fetchMeta = useCallback(async () => {
    try {
      const [ctRes, statsRes] = await Promise.all([
        get<{ data?: ContentTypeOption[] }>('/recycle-bin/content-types'),
        get<{ data?: StatsMeta }>('/recycle-bin/stats'),
      ]);
      if (ctRes?.data?.data) setContentTypes(ctRes.data.data);
      if (statsRes?.data?.data) setStats(statsRes.data.data);
    } catch {
      // Non-blocking metadata refresh
    }
  }, [get]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        sort,
      });
      if (search.trim()) params.set('search', search.trim());
      if (entityUid) params.set('entityUid', entityUid);

      const { data } = await get<{
        data?: InspectableItem[];
        meta?: { pagination?: PaginationMeta };
      }>(`/recycle-bin/items?${params.toString()}`);

      const fetchedItems = data?.data || [];
      const metaPagination = data?.meta?.pagination;

      if (fetchedItems.length === 0 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
        return;
      }

      setItems(fetchedItems);
      if (metaPagination) {
        setPagination(metaPagination);
      }
      setSelectedIds((prev) => prev.filter((id) => fetchedItems.some((item) => item.id === id)));
    } catch (err: any) {
      notifyError(err?.message || 'Failed to fetch recycle bin items', {
        title: 'Error Fetching Items',
      });
    } finally {
      setLoading(false);
    }
  }, [get, page, pageSize, search, entityUid, sort]);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const refreshData = () => {
    fetchItems();
    fetchMeta();
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleEntityUidChange = (value: string | number) => {
    const nextUid = value === 'all' ? '' : String(value);
    setEntityUid(nextUid);
    setPage(1);
    setSelectedIds([]);
  };

  const handleSortChange = (value: string | number) => {
    setSort(String(value));
    setPage(1);
  };

  const handlePageSizeChange = (value: string | number) => {
    const nextSize = Number(value) || 10;
    setPageSize(nextSize);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setEntityUid('');
    setSort('newest');
    setPage(1);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(items.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const handleRestore = async (id: number, title?: string) => {
    try {
      await post(`/recycle-bin/items/${id}/restore`, {});
      notifyRestored('Item restored successfully', {
        detail: title ? `Document: ${title}` : undefined,
      });
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      refreshData();
    } catch (err: any) {
      notifyError(
        err?.response?.data?.error?.message || err?.message || 'Failed to restore item',
        { title: 'Restore Failed' }
      );
    }
  };

  const handlePurge = (id: number, title?: string) => {
    notifyConfirmPurge({
      id,
      title: title ? `Document: ${title}` : undefined,
      onConfirm: async () => {
        try {
          await del(`/recycle-bin/items/${id}`);
          notifySnapshotDeleted('Item permanently deleted', {
            detail: title ? `Document: ${title}` : undefined,
          });
          setSelectedIds((prev) => prev.filter((item) => item !== id));
          refreshData();
        } catch (err: any) {
          notifyError(
            err?.response?.data?.error?.message || err?.message || 'Failed to purge item',
            { title: 'Purge Failed' }
          );
        }
      },
    });
  };

  const handleBulkRestore = async () => {
    if (selectedIds.length === 0) return;
    setBulkProcessing(true);
    const count = selectedIds.length;
    try {
      await post('/recycle-bin/items/bulk-restore', { ids: selectedIds });
      notifyRestored(`${count} ${count === 1 ? 'item' : 'items'} restored successfully`, {
        detail: `Restored ${count} selected records`,
      });
      setSelectedIds([]);
      refreshData();
    } catch (err: any) {
      notifyError(
        err?.response?.data?.error?.message || err?.message || 'Failed to bulk restore items',
        { title: 'Bulk Restore Failed' }
      );
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkPurge = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    notifyConfirmBulkPurge({
      count,
      onConfirm: async () => {
        setBulkProcessing(true);
        try {
          await post('/recycle-bin/items/bulk-purge', { ids: selectedIds });
          notifySnapshotDeleted(
            `${count} ${count === 1 ? 'item' : 'items'} permanently deleted`,
            {
              detail: `Purged ${count} selected records`,
            }
          );
          setSelectedIds([]);
          refreshData();
        } catch (err: any) {
          notifyError(
            err?.response?.data?.error?.message || err?.message || 'Failed to bulk purge items',
            { title: 'Bulk Purge Failed' }
          );
        } finally {
          setBulkProcessing(false);
        }
      },
    });
  };

  const handleEmptyBin = async () => {
    setBulkProcessing(true);
    try {
      await post('/recycle-bin/items/empty', {});
      notifySnapshotDeleted('Recycle bin emptied', {
        detail: 'All snapshots permanently purged',
      });
      setSelectedIds([]);
      setShowEmptyModal(false);
      refreshData();
    } catch (err: any) {
      notifyError(
        err?.response?.data?.error?.message || err?.message || 'Failed to empty recycle bin',
        { title: 'Empty Bin Failed' }
      );
    } finally {
      setBulkProcessing(false);
    }
  };

  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const indeterminate = selectedIds.length > 0 && selectedIds.length < items.length;
  const visiblePages = getVisiblePages(page, pagination.pageCount);
  const startItem = pagination.total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, pagination.total);
  const hasFilters = search.trim() !== '' || entityUid !== '';

  return (
    <Main>
      <PageWrapper>
        <TopHeader>
          <HeaderLeft>
            <HeaderIconBox>
              <Trash width={20} height={20} />
            </HeaderIconBox>
            <div>
              <TitleRow>
                <PageTitle>Recycle Bin</PageTitle>
                <CountPill>
                  {stats.total} {stats.total === 1 ? 'item' : 'items'}
                </CountPill>
              </TitleRow>
              <HeaderSubtitle>
                Recover deleted content items before permanent purge. Items are automatically removed after{' '}
                <strong>{stats.retentionDays} days</strong>.
              </HeaderSubtitle>
            </div>
          </HeaderLeft>

          <EmptyBinButton
            type="button"
            disabled={stats.total === 0 || bulkProcessing}
            onClick={() => setShowEmptyModal(true)}
          >
            <WarningCircle width={16} height={16} />
            Empty Bin
          </EmptyBinButton>
        </TopHeader>

        <MetricsGrid>
          <MetricCard>
            <MetricLabel>Total Deleted</MetricLabel>
            <MetricValueRow>
              <MetricValue>{stats.total}</MetricValue>
              <MetricHint>Recoverable</MetricHint>
            </MetricValueRow>
          </MetricCard>
          <MetricCard>
            <MetricLabel>Expiring Soon</MetricLabel>
            <MetricValueRow>
              <MetricValue $tone="amber">{stats.expiringSoon}</MetricValue>
              <MetricHint>&le; 3 days left</MetricHint>
            </MetricValueRow>
          </MetricCard>
          <MetricCard>
            <MetricLabel>Content Types</MetricLabel>
            <MetricValueRow>
              <MetricValue>{stats.contentTypesCount}</MetricValue>
              <MetricHint>Models</MetricHint>
            </MetricValueRow>
          </MetricCard>
          <MetricCard>
            <MetricLabel>Retention Policy</MetricLabel>
            <MetricValueRow>
              <MetricValue $tone="brand">{stats.retentionDays}d</MetricValue>
              <MetricHint>Auto-purge</MetricHint>
            </MetricValueRow>
          </MetricCard>
        </MetricsGrid>

        <Toolbar>
          <SearchWrapper>
            <Searchbar
              name="search"
              placeholder="Search by title..."
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSearchChange(e.target.value)}
              onClear={() => handleSearchChange('')}
              clearLabel="Clear search"
            >
              Search by title
            </Searchbar>
          </SearchWrapper>

          <FilterGroup>
            <Box style={{ minWidth: 210 }}>
              <SingleSelect
                aria-label="Filter by content type"
                placeholder="All Content Types"
                value={entityUid || 'all'}
                onChange={handleEntityUidChange}
                onClear={entityUid ? () => handleEntityUidChange('all') : undefined}
                clearLabel="Clear content type filter"
              >
                <SingleSelectOption value="all">All Content Types</SingleSelectOption>
                {contentTypes.map((ct) => (
                  <SingleSelectOption key={ct.uid} value={ct.uid}>
                    {ct.displayName !== ct.uid ? `${ct.displayName} (${ct.uid})` : ct.uid}
                  </SingleSelectOption>
                ))}
              </SingleSelect>
            </Box>

            <Box style={{ minWidth: 175 }}>
              <SingleSelect
                aria-label="Sort deleted items"
                value={sort}
                onChange={handleSortChange}
              >
                <SingleSelectOption value="newest">Newest Deleted</SingleSelectOption>
                <SingleSelectOption value="oldest">Oldest Deleted</SingleSelectOption>
                <SingleSelectOption value="expiring">Expiring Soonest</SingleSelectOption>
                <SingleSelectOption value="title">Title (A–Z)</SingleSelectOption>
              </SingleSelect>
            </Box>
          </FilterGroup>
        </Toolbar>

        {selectedIds.length > 0 && (
          <BulkBar>
            <Flex gap={2} alignItems="center">
              <BulkCountBadge>{selectedIds.length}</BulkCountBadge>
              <Typography variant="omega" fontWeight="semiBold">
                {selectedIds.length === 1 ? 'item' : 'items'} selected
              </Typography>
              <Button
                size="S"
                variant="ghost"
                onClick={() => setSelectedIds([])}
                disabled={bulkProcessing}
              >
                Clear
              </Button>
            </Flex>
            <Flex gap={2}>
              <Button
                size="S"
                variant="secondary"
                startIcon={<ArrowClockwise />}
                onClick={handleBulkRestore}
                loading={bulkProcessing}
              >
                Restore Selected ({selectedIds.length})
              </Button>
              <Button
                size="S"
                variant="danger"
                startIcon={<Trash />}
                onClick={handleBulkPurge}
                loading={bulkProcessing}
              >
                Delete Permanently ({selectedIds.length})
              </Button>
            </Flex>
          </BulkBar>
        )}

        <TableCard>
          <TableScroll>
            <StyledTable>
              <StyledThead>
                <tr>
                  <th style={{ width: 48, paddingLeft: 16, paddingRight: 8 }}>
                    <Checkbox
                      checked={allSelected ? true : indeterminate ? 'indeterminate' : false}
                      onCheckedChange={(checked: boolean) => handleSelectAll(checked)}
                      aria-label="Select all items"
                    />
                  </th>
                  <th>Title</th>
                  <th>Content Type</th>
                  <th>Deleted At</th>
                  <th>Deleted By</th>
                  <th style={{ textAlign: 'right', paddingRight: 16 }}>Actions</th>
                </tr>
              </StyledThead>
              <tbody>
                {items.map((row) => {
                  const isChecked = selectedIds.includes(row.id);
                  const palette = getTypePalette(row.entityUid);
                  const daysLeft = getDaysRemaining(row.deletedAt, stats.retentionDays);
                  const authorName = getAuthorDisplay(row.deletedBy);
                  const deletedDate = new Date(row.deletedAt);
                  const formattedDate = deletedDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  const formattedTime = deletedDate.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  const matchedType = contentTypes.find((ct) => ct.uid === row.entityUid);
                  const typeLabel =
                    matchedType && matchedType.displayName !== row.entityUid
                      ? matchedType.displayName
                      : row.entityUid;

                  return (
                    <StyledRow key={row.id} $selected={isChecked}>
                      <td style={{ width: 48, paddingLeft: 16, paddingRight: 8 }}>
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={() => handleToggleSelect(row.id)}
                          aria-label={`Select item ${row.title || row.recordDocumentId}`}
                        />
                      </td>
                      <td>
                        <TitleButton type="button" onClick={() => setInspectedItem(row)}>
                          <ItemTitleText className="rb-title-text">
                            {row.title || row.recordDocumentId}
                          </ItemTitleText>
                          <ItemSubText>{getSlugOrDocId(row)}</ItemSubText>
                        </TitleButton>
                      </td>
                      <td>
                        <TypeBadge $bg={palette.bg} $text={palette.text} $border={palette.border}>
                          {typeLabel}
                        </TypeBadge>
                      </td>
                      <td>
                        <DatePrimary>{formattedDate}</DatePrimary>
                        <ExpiryText $expiringSoon={daysLeft <= 3}>
                          {formattedTime} &middot; {daysLeft}d left
                        </ExpiryText>
                      </td>
                      <td>
                        <AuthorCell>
                          <AvatarCircle>{getInitials(authorName)}</AvatarCircle>
                          <Typography variant="pi" fontWeight="medium">
                            {authorName}
                          </Typography>
                        </AuthorCell>
                      </td>
                      <td style={{ textAlign: 'right', paddingRight: 16 }}>
                        {selectedIds.length === 0 ? (
                          <Flex justifyContent="flex-end" gap={2}>
                            <PreviewIconButton
                              type="button"
                              title="Preview snapshot"
                              aria-label={`Preview ${row.title || row.recordDocumentId}`}
                              onClick={() => setInspectedItem(row)}
                            >
                              <Eye width={15} height={15} />
                            </PreviewIconButton>
                            <RestorePillButton
                              type="button"
                              onClick={() => handleRestore(row.id, row.title)}
                            >
                              <ArrowClockwise width={13} height={13} />
                              Restore
                            </RestorePillButton>
                            <PurgeIconButton
                              type="button"
                              title="Delete permanently"
                              aria-label={`Delete ${row.title || row.recordDocumentId} permanently`}
                              onClick={() => handlePurge(row.id, row.title)}
                            >
                              <Trash width={15} height={15} />
                            </PurgeIconButton>
                          </Flex>
                        ) : (
                          <Typography variant="pi" textColor="neutral400">
                            —
                          </Typography>
                        )}
                      </td>
                    </StyledRow>
                  );
                })}
              </tbody>
            </StyledTable>
          </TableScroll>

          {items.length === 0 && (
            <EmptyStateBox>
              <EmptyIconWrap>
                <Trash width={24} height={24} />
              </EmptyIconWrap>
              <Typography variant="delta" fontWeight="bold">
                {loading
                  ? 'Loading recycle bin...'
                  : hasFilters
                  ? 'No matching items found'
                  : 'Recycle bin is empty'}
              </Typography>
              <Box paddingTop={2}>
                <Typography variant="omega" textColor="neutral600">
                  {loading
                    ? 'Fetching archived document snapshots...'
                    : hasFilters
                    ? 'Try adjusting your search query or clearing the content type filter.'
                    : `Deleted content items will appear here for ${stats.retentionDays} days so you can restore them before they are permanently purged.`}
                </Typography>
              </Box>
              {!loading && hasFilters && (
                <Box paddingTop={4}>
                  <Button variant="default" size="S" onClick={handleResetFilters}>
                    Reset search &amp; filters
                  </Button>
                </Box>
              )}
            </EmptyStateBox>
          )}

          <TableFooter>
            <Flex gap={3} alignItems="center">
              <Box style={{ width: 130 }}>
                <SingleSelect
                  aria-label="Entries per page"
                  size="S"
                  value={String(pageSize)}
                  onChange={handlePageSizeChange}
                >
                  <SingleSelectOption value="10">10 / page</SingleSelectOption>
                  <SingleSelectOption value="25">25 / page</SingleSelectOption>
                  <SingleSelectOption value="50">50 / page</SingleSelectOption>
                  <SingleSelectOption value="100">100 / page</SingleSelectOption>
                </SingleSelect>
              </Box>
              <Typography variant="pi" textColor="neutral600">
                Showing {startItem}–{endItem} of {pagination.total}{' '}
                {pagination.total === 1 ? 'item' : 'items'}
              </Typography>
            </Flex>

            {pagination.pageCount > 1 && (
              <Pagination activePage={page} pageCount={pagination.pageCount} label="Pagination">
                <PreviousLink
                  href={`#page-${Math.max(1, page - 1)}`}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    if (page > 1) setPage(page - 1);
                  }}
                >
                  Previous page
                </PreviousLink>
                {visiblePages.map((p) =>
                  typeof p === 'number' ? (
                    <PageLink
                      key={p}
                      number={p}
                      href={`#page-${p}`}
                      onClick={(e: React.MouseEvent) => {
                        e.preventDefault();
                        setPage(p);
                      }}
                    >
                      Go to page {p}
                    </PageLink>
                  ) : (
                    <Dots key={p}>And more pages</Dots>
                  )
                )}
                <NextLink
                  href={`#page-${Math.min(pagination.pageCount, page + 1)}`}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    if (page < pagination.pageCount) setPage(page + 1);
                  }}
                >
                  Next page
                </NextLink>
              </Pagination>
            )}
          </TableFooter>
        </TableCard>

        <ItemInspectorModal
          item={inspectedItem}
          retentionDays={stats.retentionDays}
          onClose={() => setInspectedItem(null)}
          onRestore={handleRestore}
          onPurge={handlePurge}
        />

        {showEmptyModal && (
          <ModalOverlay onClick={() => setShowEmptyModal(false)}>
            <ModalCard $maxWidth="440px" onClick={(e) => e.stopPropagation()}>
              <Box padding={6}>
                <Flex alignItems="flex-start" gap={3}>
                  <Box
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: 'rgba(244, 63, 94, 0.12)',
                      border: '1px solid rgba(244, 63, 94, 0.28)',
                      color: '#e11d48',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <WarningCircle width={20} height={20} />
                  </Box>
                  <Box>
                    <Typography variant="delta" fontWeight="bold">
                      Empty Recycle Bin?
                    </Typography>
                    <Box paddingTop={2}>
                      <Typography variant="omega" textColor="neutral600">
                        This will permanently purge all {stats.total}{' '}
                        {stats.total === 1 ? 'item' : 'items'} in the recycle bin. This action cannot be
                        undone.
                      </Typography>
                    </Box>
                  </Box>
                </Flex>
                <Box paddingTop={6}>
                  <Flex justifyContent="flex-end" gap={2}>
                    <Button
                      variant="tertiary"
                      onClick={() => setShowEmptyModal(false)}
                      disabled={bulkProcessing}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      onClick={handleEmptyBin}
                      loading={bulkProcessing}
                    >
                      Delete Permanently
                    </Button>
                  </Flex>
                </Box>
              </Box>
            </ModalCard>
          </ModalOverlay>
        )}
      </PageWrapper>
    </Main>
  );
};

export { HomePage };
