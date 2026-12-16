import React, { useState, useEffect } from 'react';
import { Box, Button, Flex, Typography } from '@strapi/design-system';
import { Cross, Duplicate, Check } from '@strapi/icons';
import {
  JsonPreview,
  ModalCard,
  ModalOverlay,
  TabSwitchGroup,
  TabSwitchButton,
  FieldsPreviewList,
  FieldPreviewRow,
} from './RecycleBinStyles';

export interface InspectableItem {
  id: number;
  entityUid: string;
  title: string;
  recordDocumentId: string;
  payload?: unknown;
  deletedAt: string;
  deletedBy?: { firstname?: string; lastname?: string; email?: string };
}

interface ItemInspectorModalProps {
  item: InspectableItem | null;
  retentionDays: number;
  onClose: () => void;
  onRestore: (id: number, title?: string) => void;
  onPurge: (id: number, title?: string) => void;
}

export const getDaysRemaining = (deletedAt: string, retentionDays: number): number => {
  const deletedTime = new Date(deletedAt).getTime();
  if (Number.isNaN(deletedTime)) return retentionDays;
  const expiresAt = deletedTime + retentionDays * 24 * 60 * 60 * 1000;
  const diffDays = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
  return Math.max(0, diffDays);
};

export const getAuthorDisplay = (deletedBy?: InspectableItem['deletedBy']) => {
  if (!deletedBy) return 'System / API';
  const fullName = [deletedBy.firstname, deletedBy.lastname].filter(Boolean).join(' ').trim();
  return fullName || deletedBy.email || 'System / API';
};

const formatFieldValue = (val: unknown): string => {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'string') return val.length > 240 ? `${val.slice(0, 240)}…` : val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  try {
    const serialized = JSON.stringify(val);
    return serialized.length > 240 ? `${serialized.slice(0, 240)}…` : serialized;
  } catch {
    return String(val);
  }
};

export const ItemInspectorModal: React.FC<ItemInspectorModalProps> = ({
  item,
  retentionDays,
  onClose,
  onRestore,
  onPurge,
}) => {
  const [viewMode, setViewMode] = useState<'fields' | 'json'>('fields');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    setViewMode('fields');
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const daysLeft = getDaysRemaining(item.deletedAt, retentionDays);
  const author = getAuthorDisplay(item.deletedBy);
  const payloadObj = item.payload ?? {
    documentId: item.recordDocumentId,
    entityUid: item.entityUid,
    title: item.title,
    deletedAt: item.deletedAt,
  };
  const jsonString = JSON.stringify(payloadObj, null, 2);

  const primaryRecord = Array.isArray(payloadObj) ? payloadObj[0] : payloadObj;
  const fieldEntries =
    primaryRecord && typeof primaryRecord === 'object'
      ? Object.entries(primaryRecord as Record<string, unknown>)
      : [];

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalCard $maxWidth="620px" onClick={(e) => e.stopPropagation()}>
        <Box
          paddingTop={4}
          paddingBottom={4}
          paddingLeft={6}
          paddingRight={6}
          style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}
        >
          <Flex justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="sigma" textColor="primary600">
                SNAPSHOT PREVIEW
              </Typography>
              <Box paddingTop={1}>
                <Typography variant="delta" fontWeight="bold">
                  {item.title || item.recordDocumentId}
                </Typography>
              </Box>
            </Box>
            <Button variant="ghost" size="S" onClick={onClose} aria-label="Close snapshot preview">
              <Cross />
            </Button>
          </Flex>
        </Box>

        <Box padding={6}>
          <Flex direction="column" alignItems="stretch" gap={4}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 12,
              }}
            >
              <Box padding={3} background="neutral100" hasRadius>
                <Typography variant="pi" textColor="neutral500">
                  Content Type
                </Typography>
                <Box paddingTop={1}>
                  <Typography variant="omega" fontWeight="semiBold">
                    {item.entityUid}
                  </Typography>
                </Box>
              </Box>
              <Box padding={3} background="neutral100" hasRadius>
                <Typography variant="pi" textColor="neutral500">
                  Document ID
                </Typography>
                <Box paddingTop={1}>
                  <Typography variant="omega" fontWeight="semiBold">
                    {item.recordDocumentId}
                  </Typography>
                </Box>
              </Box>
              <Box padding={3} background="neutral100" hasRadius>
                <Typography variant="pi" textColor="neutral500">
                  Deleted By
                </Typography>
                <Box paddingTop={1}>
                  <Typography variant="omega" fontWeight="semiBold">
                    {author}
                  </Typography>
                </Box>
              </Box>
              <Box padding={3} background="neutral100" hasRadius>
                <Typography variant="pi" textColor="neutral500">
                  Time Remaining
                </Typography>
                <Box paddingTop={1}>
                  <Typography variant="omega" fontWeight="semiBold">
                    {daysLeft} {daysLeft === 1 ? 'day' : 'days'} until auto-purge
                  </Typography>
                </Box>
              </Box>
            </div>

            <Box>
              <Flex justifyContent="space-between" alignItems="center" paddingBottom={2}>
                <TabSwitchGroup role="tablist" aria-label="Snapshot view mode">
                  <TabSwitchButton
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'fields'}
                    $active={viewMode === 'fields'}
                    onClick={() => setViewMode('fields')}
                  >
                    Fields
                  </TabSwitchButton>
                  <TabSwitchButton
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'json'}
                    $active={viewMode === 'json'}
                    onClick={() => setViewMode('json')}
                  >
                    Raw JSON
                  </TabSwitchButton>
                </TabSwitchGroup>

                <Button
                  size="S"
                  variant="tertiary"
                  startIcon={copied ? <Check /> : <Duplicate />}
                  onClick={handleCopyJson}
                >
                  {copied ? 'Copied' : 'Copy JSON'}
                </Button>
              </Flex>

              {viewMode === 'fields' ? (
                <FieldsPreviewList>
                  {fieldEntries.length > 0 ? (
                    fieldEntries.map(([key, value]) => (
                      <FieldPreviewRow key={key}>
                        <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                          {key}
                        </Typography>
                        <Typography variant="pi" textColor="neutral800" style={{ wordBreak: 'break-word' }}>
                          {formatFieldValue(value)}
                        </Typography>
                      </FieldPreviewRow>
                    ))
                  ) : (
                    <Box padding={4} textAlign="center">
                      <Typography variant="pi" textColor="neutral500">
                        No structured fields available. Switch to Raw JSON to inspect.
                      </Typography>
                    </Box>
                  )}
                </FieldsPreviewList>
              ) : (
                <JsonPreview>{jsonString}</JsonPreview>
              )}
            </Box>
          </Flex>
        </Box>

        <Box
          paddingTop={4}
          paddingBottom={4}
          paddingLeft={6}
          paddingRight={6}
          background="neutral100"
          style={{ borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}
        >
          <Flex justifyContent="flex-end" gap={2}>
            <Button
              variant="danger-light"
              onClick={() => {
                onClose();
                onPurge(item.id, item.title);
              }}
            >
              Delete Permanently
            </Button>
            <Button
              variant="default"
              onClick={() => {
                onClose();
                onRestore(item.id, item.title);
              }}
            >
              Restore Item
            </Button>
          </Flex>
        </Box>
      </ModalCard>
    </ModalOverlay>
  );
};
