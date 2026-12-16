import styled from 'styled-components';

export const PageWrapper = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 32px 48px;
  color: ${({ theme }) => theme.colors.neutral800};

  @media (max-width: 768px) {
    padding: 20px 16px 36px;
  }
`;

export const TopHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral200};
`;

export const HeaderLeft = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 14px;
`;

export const HeaderIconBox = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(99, 102, 241, 0.12);
  border: 1px solid rgba(99, 102, 241, 0.28);
  color: #6366f1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const TitleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

export const PageTitle = styled.h1`
  font-size: 2.2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: ${({ theme }) => theme.colors.neutral900};
  margin: 0;
`;

export const CountPill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 1.2rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: ${({ theme }) => theme.colors.neutral150};
  color: ${({ theme }) => theme.colors.neutral700};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
`;

export const HeaderSubtitle = styled.p`
  margin: 6px 0 0;
  font-size: 1.35rem;
  color: ${({ theme }) => theme.colors.neutral600};
  line-height: 1.45;

  strong {
    color: ${({ theme }) => theme.colors.neutral800};
    font-weight: 600;
  }
`;

export const EmptyBinButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-radius: 10px;
  font-size: 1.3rem;
  font-weight: 600;
  cursor: pointer;
  background: rgba(244, 63, 94, 0.1);
  color: #e11d48;
  border: 1px solid rgba(244, 63, 94, 0.28);
  transition: background-color 0.15s ease, opacity 0.15s ease;

  &:hover:not(:disabled) {
    background: rgba(244, 63, 94, 0.18);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const MetricsGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 22px 0;

  @media (max-width: 960px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const MetricCard = styled.div`
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  padding: 14px 16px;
`;

export const MetricLabel = styled.div`
  font-size: 1.2rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.neutral600};
`;

export const MetricValueRow = styled.div`
  margin-top: 6px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
`;

export const MetricValue = styled.span<{ $tone?: 'default' | 'amber' | 'brand' }>`
  font-size: 2.1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  color: ${({ theme, $tone }) => {
    if ($tone === 'amber') return '#d97706';
    if ($tone === 'brand') return '#6366f1';
    return theme.colors.neutral900;
  }};
`;

export const MetricHint = styled.span`
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.neutral500};
`;

export const Toolbar = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

export const SearchWrapper = styled.div`
  flex: 1;
  min-width: 240px;
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

export const BulkBar = styled.div`
  margin-bottom: 16px;
  padding: 10px 16px;
  border-radius: 12px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.3);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const BulkCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 6px;
  background: #6366f1;
  color: #ffffff;
  font-size: 1.2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

export const TableCard = styled.div`
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  overflow: hidden;
`;

export const TableScroll = styled.div`
  overflow-x: auto;
`;

export const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;
`;

export const StyledThead = styled.thead`
  background: ${({ theme }) => theme.colors.neutral100};
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral200};

  th {
    padding: 13px 14px;
    font-size: 1.1rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: ${({ theme }) => theme.colors.neutral600};
    white-space: nowrap;
  }
`;

export const StyledRow = styled.tr<{ $selected?: boolean }>`
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  background: ${({ $selected }) => ($selected ? 'rgba(99, 102, 241, 0.07)' : 'transparent')};
  transition: background-color 0.12s ease;

  &:hover {
    background: ${({ theme, $selected }) =>
      $selected ? 'rgba(99, 102, 241, 0.1)' : theme.colors.neutral100};
  }

  td {
    padding: 14px;
    vertical-align: middle;
  }
`;

export const TitleButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  text-align: left;
  cursor: pointer;
  display: block;

  &:hover .rb-title-text {
    color: #6366f1;
  }
`;

export const ItemTitleText = styled.div`
  font-size: 1.4rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.neutral900};
  transition: color 0.15s ease;
`;

export const ItemSubText = styled.div`
  font-size: 1.2rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: ${({ theme }) => theme.colors.neutral500};
  margin-top: 3px;
`;

const BADGE_PALETTE = [
  { bg: 'rgba(99, 102, 241, 0.12)', text: '#6366f1', border: 'rgba(99, 102, 241, 0.25)' },
  { bg: 'rgba(14, 165, 233, 0.12)', text: '#0284c7', border: 'rgba(14, 165, 233, 0.25)' },
  { bg: 'rgba(16, 185, 129, 0.12)', text: '#059669', border: 'rgba(16, 185, 129, 0.25)' },
  { bg: 'rgba(168, 85, 247, 0.12)', text: '#9333ea', border: 'rgba(168, 85, 247, 0.25)' },
  { bg: 'rgba(245, 158, 11, 0.12)', text: '#d97706', border: 'rgba(245, 158, 11, 0.25)' },
  { bg: 'rgba(236, 72, 153, 0.12)', text: '#db2777', border: 'rgba(236, 72, 153, 0.25)' },
];

export const getTypePalette = (uid: string) => {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) >>> 0;
  }
  return BADGE_PALETTE[hash % BADGE_PALETTE.length];
};

export const TypeBadge = styled.span<{ $bg: string; $text: string; $border: string }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 1.2rem;
  font-weight: 600;
  background: ${({ $bg }) => $bg};
  color: ${({ $text }) => $text};
  border: 1px solid ${({ $border }) => $border};
  white-space: nowrap;
`;

export const DatePrimary = styled.div`
  font-size: 1.3rem;
  color: ${({ theme }) => theme.colors.neutral800};
  font-variant-numeric: tabular-nums;
`;

export const ExpiryText = styled.div<{ $expiringSoon?: boolean }>`
  font-size: 1.15rem;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
  font-weight: ${({ $expiringSoon }) => ($expiringSoon ? 600 : 400)};
  color: ${({ theme, $expiringSoon }) => ($expiringSoon ? '#d97706' : theme.colors.neutral500)};
`;

export const AuthorCell = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const AvatarCircle = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background: rgba(99, 102, 241, 0.15);
  border: 1px solid rgba(99, 102, 241, 0.28);
  color: #6366f1;
  font-size: 1.1rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const RestorePillButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 8px;
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  border: 1px solid rgba(16, 185, 129, 0.25);
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(16, 185, 129, 0.22);
  }
`;

export const PurgeIconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.neutral500};
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;

  &:hover {
    color: #e11d48;
    background: rgba(244, 63, 94, 0.12);
  }
`;

export const PreviewIconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.neutral500};
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;

  &:hover {
    color: #6366f1;
    background: rgba(99, 102, 241, 0.12);
  }
`;

export const TabSwitchGroup = styled.div`
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral150};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
`;

export const TabSwitchButton = styled.button<{ $active?: boolean }>`
  padding: 5px 12px;
  border-radius: 6px;
  border: none;
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  background: ${({ theme, $active }) => ($active ? theme.colors.neutral0 : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.neutral900 : theme.colors.neutral600)};
  box-shadow: ${({ $active }) => ($active ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none')};
`;

export const FieldsPreviewList = styled.div`
  max-height: 260px;
  overflow-y: auto;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  background: ${({ theme }) => theme.colors.neutral100};
`;

export const FieldPreviewRow = styled.div`
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  font-size: 1.25rem;

  &:last-child {
    border-bottom: none;
  }
`;

export const EmptyStateBox = styled.div`
  padding: 56px 24px;
  text-align: center;
`;

export const EmptyIconWrap = styled.div`
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  color: ${({ theme }) => theme.colors.neutral500};
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const TableFooter = styled.div`
  padding: 14px 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.neutral200};
  background: ${({ theme }) => theme.colors.neutral100};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
`;

export const ModalCard = styled.div<{ $maxWidth?: string }>`
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || '540px'};
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.25);
  overflow: hidden;
`;

export const JsonPreview = styled.pre`
  margin: 0;
  padding: 14px;
  border-radius: 12px;
  background: #0b0f19;
  color: #e2e8f0;
  font-size: 1.2rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  line-height: 1.5;
  max-height: 260px;
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.08);
`;
