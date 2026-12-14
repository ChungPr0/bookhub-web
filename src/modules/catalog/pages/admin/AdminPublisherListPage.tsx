import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, Globe } from 'lucide-react';
import {
  useAdminPublishersQuery,
  useCreatePublisherMutation,
  useUpdatePublisherMutation,
  useDeletePublisherMutation,
} from '../../hooks/useAdminCatalogQueries';
import { AdminPublisherDto } from '../../types/adminCatalog.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import {
  DataTableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { formatVNDate } from '@/core/utils/dateTime';

interface PublisherFormProps {
  initial?: AdminPublisherDto | null;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (payload: { name: string; address?: string; website?: string }) => void;
}

const PublisherForm: React.FC<PublisherFormProps> = ({
  initial,
  isPending,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initial?.name || '');
  const [address, setAddress] = useState(initial?.address || '');
  const [website, setWebsite] = useState(initial?.website || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 150) {
      setError('Tên nhà xuất bản phải từ 2 đến 150 ký tự.');
      return;
    }
    setError('');
    onSubmit({
      name: trimmed,
      address: address.trim() || undefined,
      website: website.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tên nhà xuất bản"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError('');
        }}
        placeholder="VD: NXB Trẻ"
        error={error || undefined}
      />

      <Input
        label="Địa chỉ"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="161B Lý Chính Thắng, Q.3, TP.HCM"
      />

      <Input
        label="Website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        placeholder="https://www.nxbtre.com.vn"
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending}>
          {initial ? 'Lưu thay đổi' : 'Thêm NXB'}
        </Button>
      </div>
    </form>
  );
};

export const AdminPublisherListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPublisher, setEditingPublisher] = useState<AdminPublisherDto | null>(null);
  const [deletingPublisher, setDeletingPublisher] = useState<AdminPublisherDto | null>(null);

  const { data, isLoading } = useAdminPublishersQuery({
    keyword: keyword.trim() || undefined,
    page,
    size: 15,
  });

  const createMutation = useCreatePublisherMutation();
  const updateMutation = useUpdatePublisherMutation();
  const deleteMutation = useDeletePublisherMutation();

  const publishers = data?.items || [];
  const pageMetadata = data?.page;

  const openCreate = () => {
    setEditingPublisher(null);
    setIsModalOpen(true);
  };

  const openEdit = (pub: AdminPublisherDto) => {
    setEditingPublisher(pub);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nhà xuất bản"
        description="Quản lý đối tác nhà xuất bản và đơn vị phát hành sách"
        actions={
          canEdit ? (
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
              Thêm NXB
            </Button>
          ) : undefined
        }
      />

      <FilterBar>
        <div className="w-full max-w-sm">
          <Input
            placeholder="Tìm theo tên nhà xuất bản..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={publishers.length === 0}
        skeletonColumns={canEdit ? 6 : 5}
        skeletonRows={7}
        emptyTitle="Không tìm thấy nhà xuất bản nào"
        emptyDescription="Thử từ khóa khác hoặc thêm nhà xuất bản mới."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Nhà xuất bản</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead>Website</TableHead>
              <TableHead className="text-right">Số ấn phẩm</TableHead>
              <TableHead>Ngày tạo</TableHead>
              {canEdit && <TableHead className="text-right">Thao tác</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {publishers.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-3xs font-mono text-slate-400">{p.slug}</p>
                </TableCell>
                <TableCell className="max-w-xs truncate text-slate-600">
                  {p.address || '—'}
                </TableCell>
                <TableCell>
                  {p.website ? (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[160px]">{p.website}</span>
                    </a>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant="outline" size="sm">
                    {p.bookCount}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-600">{formatVNDate(p.createdAt)}</TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(p)}
                        aria-label="Sửa NXB"
                        title="Sửa NXB"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeletingPublisher(p)}
                        aria-label="Xóa NXB"
                        title="Xóa NXB"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPublisher ? 'Chỉnh sửa nhà xuất bản' : 'Thêm NXB'}
      >
        {isModalOpen && (
          <PublisherForm
            key={editingPublisher?.id ?? 'new'}
            initial={editingPublisher}
            isPending={createMutation.isPending || updateMutation.isPending}
            onClose={() => setIsModalOpen(false)}
            onSubmit={(payload) => {
              if (editingPublisher) {
                updateMutation.mutate(
                  { id: editingPublisher.id, payload },
                  { onSuccess: () => setIsModalOpen(false) }
                );
              } else {
                createMutation.mutate(payload, {
                  onSuccess: () => setIsModalOpen(false),
                });
              }
            }}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingPublisher)}
        onClose={() => setDeletingPublisher(null)}
        onConfirm={() => {
          if (deletingPublisher) {
            deleteMutation.mutate(deletingPublisher.id, {
              onSuccess: () => setDeletingPublisher(null),
            });
          }
        }}
        title="Xóa nhà xuất bản"
        description={`Bạn có chắc muốn xóa "${deletingPublisher?.name}"? Không thể xóa nếu nhà xuất bản đang có sách liên kết.`}
        variant="destructive"
        confirmLabel="Xóa NXB"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
