import React, { useMemo, useState } from 'react';
import { Plus, Edit3, Trash2, FolderTree, FolderPlus } from 'lucide-react';
import {
  useAdminCategoryTreeQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../../hooks/useAdminCatalogQueries';
import { AdminCategoryTreeDto } from '../../types/adminCatalog.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  DataTableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';

interface FlatCategoryNode {
  node: AdminCategoryTreeDto;
  level: number;
}

function flattenTree(nodes: AdminCategoryTreeDto[], level = 0): FlatCategoryNode[] {
  const result: FlatCategoryNode[] = [];
  for (const node of nodes) {
    result.push({ node, level });
    if (node.children && node.children.length > 0) {
      result.push(...flattenTree(node.children, level + 1));
    }
  }
  return result;
}

interface CategoryFormProps {
  initial?: AdminCategoryTreeDto | null;
  defaultParentId?: number | null;
  parentOptions: Array<{ value: string; label: string }>;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    parentId: number | null;
    description?: string;
    sortOrder: number;
  }) => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  initial,
  defaultParentId,
  parentOptions,
  isPending,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initial?.name || '');
  const [parentId, setParentId] = useState<string>(
    initial?.parentId
      ? String(initial.parentId)
      : defaultParentId
        ? String(defaultParentId)
        : ''
  );
  const [description, setDescription] = useState(initial?.description || '');
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setError('Tên danh mục phải từ 2 đến 100 ký tự.');
      return;
    }
    setError('');
    onSubmit({
      name: trimmed,
      parentId: parentId ? Number(parentId) : null,
      description: description.trim() || undefined,
      sortOrder: Math.max(0, Number(sortOrder) || 0),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tên danh mục"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError('');
        }}
        placeholder="VD: Văn học nước ngoài"
        error={error || undefined}
      />

      <Select
        label="Danh mục cha"
        helperText="Hỗ trợ tối đa 3 cấp danh mục."
        value={parentId}
        onChange={(e) => setParentId(e.target.value)}
        options={[{ value: '', label: '— Danh mục gốc (Cấp 1) —' }, ...parentOptions]}
      />

      <Input
        label="Thứ tự hiển thị"
        type="number"
        min={0}
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      />

      <Textarea
        label="Mô tả"
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Mô tả ngắn gọn về danh mục sách..."
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending}>
          {initial ? 'Lưu thay đổi' : 'Thêm danh mục'}
        </Button>
      </div>
    </form>
  );
};

export const AdminCategoryListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const { data: tree = [], isLoading } = useAdminCategoryTreeQuery();
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<AdminCategoryTreeDto | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<number | null>(null);
  const [deletingNode, setDeletingNode] = useState<AdminCategoryTreeDto | null>(null);

  const flatNodes = useMemo(() => flattenTree(tree), [tree]);

  const parentOptions = useMemo(() => {
    return flatNodes
      .filter(({ node }) => node.depth < 3 && node.id !== editingNode?.id)
      .map(({ node, level }) => ({
        value: String(node.id),
        label: `${'— '.repeat(level)}${node.name} (Cấp ${node.depth})`,
      }));
  }, [flatNodes, editingNode]);

  const openCreateModal = (parentId: number | null = null) => {
    setEditingNode(null);
    setDefaultParentId(parentId);
    setIsModalOpen(true);
  };

  const openEditModal = (node: AdminCategoryTreeDto) => {
    setEditingNode(node);
    setDefaultParentId(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Danh mục sách"
        description="Quản lý cây danh mục đa cấp và số lượng sách trực thuộc"
        actions={
          canEdit ? (
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => openCreateModal(null)}>
              Thêm danh mục
            </Button>
          ) : undefined
        }
      />

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={flatNodes.length === 0}
        skeletonColumns={canEdit ? 6 : 5}
        skeletonRows={7}
        emptyIcon={<FolderTree className="w-6 h-6" />}
        emptyTitle="Chưa có danh mục nào"
        emptyDescription="Tạo danh mục đầu tiên để phân loại sách trên cửa hàng."
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Tên danh mục</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-center">Cấp</TableHead>
              <TableHead className="text-right">Thứ tự</TableHead>
              <TableHead className="text-right">Sách trực tiếp / Tổng</TableHead>
              {canEdit && <TableHead className="text-right">Thao tác</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {flatNodes.map(({ node, level }) => (
              <TableRow key={node.id}>
                <TableCell>
                  <div
                    className="flex items-center gap-2"
                    style={{ paddingLeft: `${level * 22}px` }}
                  >
                    {level > 0 && <span className="text-slate-300">└─</span>}
                    <div>
                      <p className="font-semibold text-slate-900">{node.name}</p>
                      {node.description && (
                        <p className="text-2xs text-slate-400 line-clamp-1">{node.description}</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-2xs text-slate-500">{node.slug}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" size="sm">
                    Cấp {node.depth}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono">{node.sortOrder}</TableCell>
                <TableCell className="text-right">
                  <span className="font-semibold text-slate-900">{node.bookCount}</span>
                  <span className="text-slate-400"> / {node.totalBookCount}</span>
                </TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {node.depth < 3 && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openCreateModal(node.id)}
                          title="Thêm danh mục con"
                          aria-label="Thêm danh mục con"
                        >
                          <FolderPlus className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEditModal(node)}
                        title="Chỉnh sửa"
                        aria-label="Chỉnh sửa"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeletingNode(node)}
                        title="Xóa danh mục"
                        aria-label="Xóa danh mục"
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
        title={editingNode ? 'Chỉnh sửa danh mục' : 'Thêm danh mục'}
      >
        {isModalOpen && (
          <CategoryForm
            key={`${editingNode?.id ?? 'new'}-${defaultParentId ?? 'root'}`}
            initial={editingNode}
            defaultParentId={defaultParentId}
            parentOptions={parentOptions}
            isPending={createMutation.isPending || updateMutation.isPending}
            onClose={() => setIsModalOpen(false)}
            onSubmit={(payload) => {
              if (editingNode) {
                updateMutation.mutate(
                  { id: editingNode.id, payload },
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
        isOpen={Boolean(deletingNode)}
        onClose={() => setDeletingNode(null)}
        onConfirm={() => {
          if (deletingNode) {
            deleteMutation.mutate(deletingNode.id, {
              onSuccess: () => setDeletingNode(null),
            });
          }
        }}
        title="Xóa danh mục"
        description={`Bạn có chắc muốn xóa danh mục "${deletingNode?.name}"? Danh mục còn chứa danh mục con hoặc sách sẽ không thể xóa.`}
        variant="destructive"
        confirmLabel="Xóa danh mục"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
