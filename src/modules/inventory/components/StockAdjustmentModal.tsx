import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useAdjustInventoryMutation } from '../hooks/useInventoryQueries';
import { AdjustmentReason, AdjustmentType } from '../types/inventory.types';

export interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBookId?: number;
  defaultBookTitle?: string;
}

const StockAdjustmentForm: React.FC<Omit<StockAdjustmentModalProps, 'isOpen'>> = ({
  onClose,
  defaultBookId,
  defaultBookTitle,
}) => {
  const [bookId, setBookId] = useState(defaultBookId ? String(defaultBookId) : '');
  const [type, setType] = useState<AdjustmentType>('ADJUST_OUT');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState<AdjustmentReason>('STOCKTAKE');
  const [importPrice, setImportPrice] = useState('50000');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const adjustMutation = useAdjustInventoryMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bookIdNum = Number(bookId);
    const qtyNum = Number(quantity);
    const priceNum = Number(importPrice);

    if (!bookIdNum || bookIdNum <= 0) {
      setError('Vui lòng nhập ID sách hợp lệ.');
      return;
    }
    if (!qtyNum || qtyNum < 1) {
      setError('Số lượng điều chỉnh tối thiểu là 1.');
      return;
    }
    if (type === 'ADJUST_IN' && (!priceNum || priceNum < 1)) {
      setError('Vui lòng nhập giá vốn ước lượng (> 0 ₫) khi điều chỉnh tăng kho.');
      return;
    }
    if (reason === 'OTHER' && !note.trim()) {
      setError('Vui lòng nhập ghi chú giải trình khi chọn lý do Khác.');
      return;
    }

    setError('');
    adjustMutation.mutate(
      {
        bookId: bookIdNum,
        type,
        quantity: qtyNum,
        reason,
        note: note.trim() || undefined,
        importPrice: type === 'ADJUST_IN' ? priceNum : undefined,
      },
      {
        onSuccess: () => onClose(),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}

      {defaultBookTitle && (
        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
          Sách đang chọn: <strong className="text-slate-900">{defaultBookTitle}</strong>
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="ID sách"
          type="number"
          required
          disabled={Boolean(defaultBookId)}
          value={bookId}
          onChange={(e) => setBookId(e.target.value)}
          placeholder="VD: 1"
        />

        <Select
          label="Loại điều chỉnh"
          value={type}
          onChange={(e) => setType(e.target.value as AdjustmentType)}
          options={[
            { label: 'Giảm tồn kho', value: 'ADJUST_OUT' },
            { label: 'Tăng tồn kho', value: 'ADJUST_IN' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Số lượng điều chỉnh"
          type="number"
          required
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        <Select
          label="Lý do điều chỉnh"
          value={reason}
          onChange={(e) => setReason(e.target.value as AdjustmentReason)}
          options={[
            { label: 'Kiểm kê định kỳ', value: 'STOCKTAKE' },
            { label: 'Hàng hư hỏng', value: 'DAMAGED' },
            { label: 'Thất lạc', value: 'LOST' },
            { label: 'Tìm thấy hàng dư', value: 'FOUND' },
            { label: 'Lý do khác', value: 'OTHER' },
          ]}
        />
      </div>

      {type === 'ADJUST_IN' && (
        <Input
          label="Giá vốn ước lượng / cuốn (₫)"
          type="number"
          required
          min={1}
          value={importPrice}
          onChange={(e) => setImportPrice(e.target.value)}
        />
      )}

      <Textarea
        label="Ghi chú giải trình"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Mô tả nguyên nhân chênh lệch tồn kho..."
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={adjustMutation.isPending}>
          Xác nhận
        </Button>
      </div>
    </form>
  );
};

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  defaultBookId,
  defaultBookTitle,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Điều chỉnh tồn kho"
      description="Giảm kho sẽ tự động trừ theo thứ tự lô nhập trước; tăng kho sẽ tạo lô điều chỉnh mới."
    >
      {isOpen && (
        <StockAdjustmentForm
          key={`${defaultBookId ?? 'any'}`}
          onClose={onClose}
          defaultBookId={defaultBookId}
          defaultBookTitle={defaultBookTitle}
        />
      )}
    </Modal>
  );
};
