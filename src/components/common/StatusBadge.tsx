import React from 'react';
import { Badge, BadgeProps } from '@/components/ui/Badge';

interface StatusConfig {
  label: string;
  variant: NonNullable<BadgeProps['variant']>;
}

const ORDER_STATUS_MAP: Record<string, StatusConfig> = {
  PENDING: { label: 'Chờ xác nhận', variant: 'warning' },
  CONFIRMED: { label: 'Đã xác nhận', variant: 'info' },
  SHIPPING: { label: 'Đang giao', variant: 'info' },
  COMPLETED: { label: 'Hoàn thành', variant: 'success' },
  CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
  RETURNED: { label: 'Đã trả', variant: 'default' },
};

const PAYMENT_STATUS_MAP: Record<string, StatusConfig> = {
  UNPAID: { label: 'Chưa thanh toán', variant: 'warning' },
  PAID: { label: 'Đã thanh toán', variant: 'success' },
  REFUND_PENDING: { label: 'Chờ hoàn tiền', variant: 'info' },
  REFUNDED: { label: 'Đã hoàn tiền', variant: 'outline' },
  FAILED: { label: 'Lỗi thanh toán', variant: 'destructive' },
};

const STOCK_STATUS_MAP: Record<string, StatusConfig> = {
  IN_STOCK: { label: 'Còn hàng', variant: 'success' },
  LOW_STOCK: { label: 'Sắp hết', variant: 'warning' },
  OUT_OF_STOCK: { label: 'Hết hàng', variant: 'destructive' },
};

const ACCOUNT_STATUS_MAP: Record<string, StatusConfig> = {
  ACTIVE: { label: 'Hoạt động', variant: 'success' },
  UNVERIFIED: { label: 'Chờ kích hoạt', variant: 'warning' },
  LOCKED: { label: 'Đã khóa', variant: 'destructive' },
  INACTIVE: { label: 'Tạm ngưng', variant: 'default' },
};

const BOOK_STATUS_MAP: Record<string, StatusConfig> = {
  ACTIVE: { label: 'Đang bán', variant: 'success' },
  INACTIVE: { label: 'Tạm ngưng', variant: 'default' },
};

const VOUCHER_STATUS_MAP: Record<string, StatusConfig> = {
  ACTIVE: { label: 'Đang chạy', variant: 'success' },
  UPCOMING: { label: 'Sắp diễn ra', variant: 'info' },
  EXPIRED: { label: 'Hết hạn', variant: 'default' },
  EXHAUSTED: { label: 'Hết lượt', variant: 'warning' },
  DISABLED: { label: 'Đang tắt', variant: 'destructive' },
};

const REVIEW_STATUS_MAP: Record<string, StatusConfig> = {
  VISIBLE: { label: 'Hiển thị', variant: 'success' },
  HIDDEN: { label: 'Đã ẩn', variant: 'default' },
};

const INVENTORY_TX_MAP: Record<string, StatusConfig> = {
  IMPORT: { label: 'Nhập kho', variant: 'success' },
  SALE: { label: 'Xuất bán', variant: 'info' },
  ORDER_CANCEL: { label: 'Hoàn hủy đơn', variant: 'warning' },
  RETURN: { label: 'Hoàn trả', variant: 'info' },
  ADJUST_IN: { label: 'Tăng tồn', variant: 'success' },
  ADJUST_OUT: { label: 'Giảm tồn', variant: 'destructive' },
};

const TIER_MAP: Record<string, StatusConfig> = {
  BRONZE: { label: 'Hạng Đồng', variant: 'default' },
  SILVER: { label: 'Hạng Bạc', variant: 'info' },
  GOLD: { label: 'Hạng Vàng', variant: 'warning' },
};

export type StatusBadgeDomain =
  | 'order'
  | 'payment'
  | 'stock'
  | 'account'
  | 'book'
  | 'voucher'
  | 'review'
  | 'inventoryTx'
  | 'tier';

const DOMAIN_MAPS: Record<StatusBadgeDomain, Record<string, StatusConfig>> = {
  order: ORDER_STATUS_MAP,
  payment: PAYMENT_STATUS_MAP,
  stock: STOCK_STATUS_MAP,
  account: ACCOUNT_STATUS_MAP,
  book: BOOK_STATUS_MAP,
  voucher: VOUCHER_STATUS_MAP,
  review: REVIEW_STATUS_MAP,
  inventoryTx: INVENTORY_TX_MAP,
  tier: TIER_MAP,
};

export interface StatusBadgeProps {
  domain: StatusBadgeDomain;
  status: string;
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  domain,
  status,
  size = 'sm',
  dot = true,
}) => {
  const dict = DOMAIN_MAPS[domain];
  const cfg = dict[status] || { label: status, variant: 'default' as const };

  return (
    <Badge variant={cfg.variant} size={size} dot={dot}>
      {cfg.label}
    </Badge>
  );
};
