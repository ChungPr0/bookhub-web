import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminCatalogApi } from '../api/adminCatalogApi';
import {
  AdminBookFilterParams,
  BookStatus,
  CreateBookPayload,
  SaveAuthorRequest,
  SaveCategoryRequest,
  SavePublisherRequest,
  UpdateBookPayload,
} from '../types/adminCatalog.types';

// ==========================================
// CATEGORIES HOOKS (ACT-01 .. ACT-04)
// ==========================================
export const useAdminCategoryTreeQuery = () => {
  return useQuery({
    queryKey: ['admin', 'categories', 'tree'],
    queryFn: () => adminCatalogApi.getCategoryTree(),
    staleTime: 60 * 1000,
  });
};

export const useCreateCategoryMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveCategoryRequest) => adminCatalogApi.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Thêm danh mục thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể thêm danh mục.');
    },
  });
};

export const useUpdateCategoryMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SaveCategoryRequest }) =>
      adminCatalogApi.updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Cập nhật danh mục thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật danh mục.');
    },
  });
};

export const useDeleteCategoryMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminCatalogApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.info('Đã xóa danh mục.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa danh mục này.');
    },
  });
};

// ==========================================
// AUTHORS HOOKS (AAU-01 .. AAU-05)
// ==========================================
export const useAdminAuthorsQuery = (
  params: { keyword?: string; page?: number; size?: number; sort?: string } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'authors', params],
    queryFn: () => adminCatalogApi.getAuthors(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminAuthorDetailQuery = (id: number | null) => {
  return useQuery({
    queryKey: ['admin', 'authors', 'detail', id],
    queryFn: () => adminCatalogApi.getAuthorDetail(id!),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
};

export const useCreateAuthorMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveAuthorRequest) => adminCatalogApi.createAuthor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'authors'] });
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      toast.success('Thêm tác giả thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể thêm tác giả.');
    },
  });
};

export const useUpdateAuthorMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SaveAuthorRequest }) =>
      adminCatalogApi.updateAuthor(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'authors'] });
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      toast.success('Cập nhật tác giả thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật tác giả.');
    },
  });
};

export const useDeleteAuthorMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminCatalogApi.deleteAuthor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'authors'] });
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      toast.info('Đã xóa tác giả.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa tác giả đang có sách liên kết.');
    },
  });
};

// ==========================================
// PUBLISHERS HOOKS (APB-01 .. APB-05)
// ==========================================
export const useAdminPublishersQuery = (
  params: { keyword?: string; page?: number; size?: number; sort?: string } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'publishers', params],
    queryFn: () => adminCatalogApi.getPublishers(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCreatePublisherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SavePublisherRequest) => adminCatalogApi.createPublisher(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'publishers'] });
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      toast.success('Thêm nhà xuất bản thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể thêm nhà xuất bản.');
    },
  });
};

export const useUpdatePublisherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SavePublisherRequest }) =>
      adminCatalogApi.updatePublisher(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'publishers'] });
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      toast.success('Cập nhật nhà xuất bản thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật nhà xuất bản.');
    },
  });
};

export const useDeletePublisherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminCatalogApi.deletePublisher(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'publishers'] });
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      toast.info('Đã xóa nhà xuất bản.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa nhà xuất bản đang có sách liên kết.');
    },
  });
};

// ==========================================
// ADMIN BOOKS HOOKS (ABK-01 .. ABK-06)
// ==========================================
export const useAdminBookListQuery = (params: AdminBookFilterParams = {}) => {
  return useQuery({
    queryKey: ['admin', 'books', params],
    queryFn: () => adminCatalogApi.getBooks(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminBookDetailQuery = (id: number, enabled = true) => {
  return useQuery({
    queryKey: ['admin', 'books', 'detail', id],
    queryFn: () => adminCatalogApi.getBookDetail(id),
    enabled: enabled && id > 0,
    staleTime: 0,
  });
};

export const useCreateBookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookPayload) => adminCatalogApi.createBook(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Tạo sách mới thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể tạo sách mới.');
    },
  });
};

export const useUpdateBookMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateBookPayload) => adminCatalogApi.updateBook(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.success('Cập nhật thông tin sách thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật thông tin sách.');
    },
  });
};

export const useUpdateBookStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: BookStatus }) =>
      adminCatalogApi.updateBookStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Cập nhật trạng thái kinh doanh thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật trạng thái sách.');
    },
  });
};

export const useDeleteBookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminCatalogApi.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.info('Đã xóa sản phẩm sách khỏi hệ thống.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa sách này.');
    },
  });
};
