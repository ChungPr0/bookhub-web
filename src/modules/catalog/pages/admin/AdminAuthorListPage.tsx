import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, Upload, User } from 'lucide-react';
import { toast } from 'sonner';
import {
  useAdminAuthorsQuery,
  useAdminAuthorDetailQuery,
  useCreateAuthorMutation,
  useUpdateAuthorMutation,
  useDeleteAuthorMutation,
} from '../../hooks/useAdminCatalogQueries';
import { AdminAuthorDetailDto, AdminAuthorDto } from '../../types/adminCatalog.types';
import { catalogApi } from '../../api/catalogApi';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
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

interface AuthorFormProps {
  initial?: AdminAuthorDetailDto | null;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (payload: { name: string; biography?: string; avatarUrl?: string }) => void;
}

const AuthorForm: React.FC<AuthorFormProps> = ({ initial, isPending, onClose, onSubmit }) => {
  const [name, setName] = useState(initial?.name || '');
  const [biography, setBiography] = useState(initial?.biography || '');
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl || '');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const uploaded = await catalogApi.uploadMediaSingle(file, 'AUTHORS');
      setAvatarUrl(uploaded.url);
      toast.success('Tải ảnh chân dung thành công');
    } catch {
      toast.error('Không thể tải ảnh lên.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 150) {
      setError('Tên tác giả phải từ 2 đến 150 ký tự.');
      return;
    }
    setError('');
    onSubmit({
      name: trimmed,
      biography: biography.trim() || undefined,
      avatarUrl: avatarUrl.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 overflow-hidden flex items-center justify-center shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <User className="w-7 h-7 text-blue-600" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors duration-150 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? 'Đang tải...' : 'Tải ảnh'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadAvatar}
              disabled={isUploading}
              className="hidden"
            />
          </label>
          <Input
            placeholder="Hoặc dán URL ảnh..."
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
          />
        </div>
      </div>

      <Input
        label="Tên tác giả"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError('');
        }}
        placeholder="VD: Nguyễn Nhật Ánh"
        error={error || undefined}
      />

      <Textarea
        label="Tiểu sử"
        rows={4}
        value={biography}
        onChange={(e) => setBiography(e.target.value)}
        placeholder="Giới thiệu đôi nét về tác giả..."
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending} disabled={isUploading}>
          {initial ? 'Lưu thay đổi' : 'Thêm tác giả'}
        </Button>
      </div>
    </form>
  );
};

export const AdminAuthorListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAuthorId, setEditingAuthorId] = useState<number | null>(null);
  const [deletingAuthor, setDeletingAuthor] = useState<AdminAuthorDto | null>(null);

  const { data, isLoading } = useAdminAuthorsQuery({
    keyword: keyword.trim() || undefined,
    page,
    size: 15,
  });
  const { data: editingDetail, isLoading: isLoadingDetail } =
    useAdminAuthorDetailQuery(editingAuthorId);

  const createMutation = useCreateAuthorMutation();
  const updateMutation = useUpdateAuthorMutation();
  const deleteMutation = useDeleteAuthorMutation();

  const authors = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tác giả"
        description="Tra cứu, thêm mới và cập nhật hồ sơ tác giả"
        actions={
          canEdit ? (
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateOpen(true)}>
              Thêm tác giả
            </Button>
          ) : undefined
        }
      />

      <FilterBar>
        <div className="w-full max-w-sm">
          <Input
            placeholder="Tìm theo tên tác giả..."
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
        isEmpty={authors.length === 0}
        skeletonColumns={canEdit ? 5 : 4}
        skeletonRows={7}
        emptyTitle="Không tìm thấy tác giả nào"
        emptyDescription="Thử từ khóa khác hoặc thêm tác giả mới."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Tác giả</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Số tác phẩm</TableHead>
              <TableHead>Ngày tạo</TableHead>
              {canEdit && <TableHead className="text-right">Thao tác</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {authors.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 overflow-hidden flex items-center justify-center shrink-0">
                      {a.avatarUrl ? (
                        <img
                          src={a.avatarUrl}
                          alt={a.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    <span className="font-semibold text-slate-900">{a.name}</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-2xs text-slate-500">{a.slug}</TableCell>
                <TableCell className="text-right">
                  <Badge variant="outline" size="sm">
                    {a.bookCount}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-600">{formatVNDate(a.createdAt)}</TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditingAuthorId(a.id)}
                        aria-label="Sửa tác giả"
                        title="Sửa tác giả"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeletingAuthor(a)}
                        aria-label="Xóa tác giả"
                        title="Xóa tác giả"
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

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Thêm tác giả"
      >
        {isCreateOpen && (
          <AuthorForm
            isPending={createMutation.isPending}
            onClose={() => setIsCreateOpen(false)}
            onSubmit={(payload) =>
              createMutation.mutate(payload, {
                onSuccess: () => setIsCreateOpen(false),
              })
            }
          />
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editingAuthorId !== null}
        onClose={() => setEditingAuthorId(null)}
        title="Chỉnh sửa tác giả"
      >
        {isLoadingDetail || !editingDetail ? (
          <div className="space-y-3 py-2">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        ) : (
          <AuthorForm
            key={editingDetail.id}
            initial={editingDetail}
            isPending={updateMutation.isPending}
            onClose={() => setEditingAuthorId(null)}
            onSubmit={(payload) =>
              updateMutation.mutate(
                { id: editingDetail.id, payload },
                { onSuccess: () => setEditingAuthorId(null) }
              )
            }
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingAuthor)}
        onClose={() => setDeletingAuthor(null)}
        onConfirm={() => {
          if (deletingAuthor) {
            deleteMutation.mutate(deletingAuthor.id, {
              onSuccess: () => setDeletingAuthor(null),
            });
          }
        }}
        title="Xóa tác giả"
        description={`Bạn có chắc muốn xóa tác giả "${deletingAuthor?.name}"? Không thể xóa nếu tác giả đang có sách liên kết.`}
        variant="destructive"
        confirmLabel="Xóa tác giả"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
