import React, { useState } from 'react';
import { Plus, MapPin, Edit3, Trash2, CheckCircle2, Star } from 'lucide-react';
import {
  useUserAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} from '../hooks/useUserQueries';
import { AddressModal } from '../components/AddressModal';
import { AddressDto } from '../types/user.types';
import { AddressFormData } from '../schemas/userSchemas';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { maskPhone } from '@/core/utils/masking';
import { cn } from '@/core/utils/cn';

export const AddressListPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const { data: addresses = [], isLoading } = useUserAddressesQuery();
  const createMutation = useCreateAddressMutation();
  const updateMutation = useUpdateAddressMutation();
  const deleteMutation = useDeleteAddressMutation();
  const setDefaultMutation = useSetDefaultAddressMutation();

  const handleOpenCreate = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: AddressDto) => {
    setEditingAddress(addr);
    setIsModalOpen(true);
  };

  const handleSubmitModal = (data: AddressFormData) => {
    if (editingAddress) {
      updateMutation.mutate(
        { id: editingAddress.id, payload: data },
        {
          onSuccess: () => setIsModalOpen(false),
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  const handleConfirmDelete = () => {
    if (deletingId !== null) {
      deleteMutation.mutate(deletingId, {
        onSuccess: () => setDeletingId(null),
      });
    }
  };

  const isMaxCapacity = addresses.length >= 10;

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="space-y-2 pb-4 border-b border-slate-200">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sổ địa chỉ"
        description={`Đã lưu ${addresses.length}/10 địa chỉ nhận hàng.`}
        actions={
          <Button
            onClick={handleOpenCreate}
            disabled={isMaxCapacity}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Thêm địa chỉ
          </Button>
        }
      />

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="w-6 h-6" />}
          title="Chưa có địa chỉ"
          description="Thêm địa chỉ nhận hàng để đặt sách nhanh hơn."
          actionLabel="Thêm địa chỉ"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => {
            const name = addr.receiverName || addr.recipientName || 'Người nhận';
            const phone = addr.receiverPhone || addr.phone || '';
            const fullAddr =
              addr.fullAddress ||
              [addr.detailAddress, addr.ward, addr.district, addr.province]
                .filter(Boolean)
                .join(', ');

            return (
              <Card
                key={addr.id}
                className={cn(
                  'p-4 flex flex-col justify-between gap-4',
                  addr.isDefault && 'border-blue-600 bg-blue-50/20'
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{name}</h4>
                      {addr.isDefault && (
                        <Badge variant="info" size="sm">
                          <CheckCircle2 className="w-3 h-3" /> Mặc định
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
                      {maskPhone(phone)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{fullAddr}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <div>
                    {!addr.isDefault && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDefaultMutation.mutate(addr.id)}
                        disabled={setDefaultMutation.isPending}
                        leftIcon={<Star className="w-3.5 h-3.5" />}
                      >
                        Đặt mặc định
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleOpenEdit(addr)}
                      title="Sửa"
                      aria-label="Sửa địa chỉ"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeletingId(addr.id)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      title="Xóa"
                      aria-label="Xóa địa chỉ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitModal}
        initialData={editingAddress}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmModal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleConfirmDelete}
        title="Xóa địa chỉ"
        description="Bạn có chắc muốn xóa địa chỉ này?"
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
