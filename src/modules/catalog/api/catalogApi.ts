import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AdminBookDto,
  AuthorCardDto,
  AuthorDetailDto,
  BookCardDto,
  BookDetailDto,
  BookFilterParams,
  BookReviewDto,
  BookReviewFilterParams,
  BookSearchResponse,
  BookSuggestResponse,
  CategoryDetailDto,
  CategoryNode,
  CreateAdminBookRequest,
  CreateReviewRequest,
  MediaBatchUploadResponse,
  MediaFolder,
  MediaUploadResponse,
  PublisherCardDto,
  PublisherDetailDto,
} from '../types/catalog.types';

export const catalogApi = {
  // CAT-01: Lấy cây danh mục Menu Header
  getCategoryTree: async (): Promise<CategoryNode[]> => {
    const res = await axiosClient.get<CategoryNode[]>('/categories/tree');
    return res.data || [];
  },

  // CAT-02: Chi tiết danh mục & Breadcrumb theo slug
  getCategoryBySlug: async (slug: string): Promise<CategoryDetailDto> => {
    const res = await axiosClient.get<CategoryDetailDto>(`/categories/${encodeURIComponent(slug)}`);
    return res.data;
  },

  // BOK-01: Tìm kiếm & Lọc sách đa tiêu chí kèm facets
  getBooks: async (params: BookFilterParams = {}): Promise<BookSearchResponse> => {
    const res = await axiosClient.get<BookSearchResponse>('/books', {
      params,
    });
    return res.data;
  },

  // BOK-02: Danh sách Sách bán chạy nhất
  getBestSellers: async (params?: { limit?: number; categorySlug?: string }): Promise<BookCardDto[]> => {
    const res = await axiosClient.get<BookCardDto[]>('/books/best-sellers', {
      params,
    });
    return res.data || [];
  },

  // BOK-03: Danh sách Sách mới phát hành
  getNewArrivals: async (params?: { limit?: number; categorySlug?: string }): Promise<BookCardDto[]> => {
    const res = await axiosClient.get<BookCardDto[]>('/books/new-arrivals', {
      params,
    });
    return res.data || [];
  },

  // BOK-04: Gợi ý tìm kiếm nhanh (Autocomplete)
  getBookSuggestions: async (query: string): Promise<BookSuggestResponse> => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return { books: [], authors: [], categories: [], keywords: [] };
    }
    const res = await axiosClient.get<BookSuggestResponse>('/books/suggest', {
      params: { q: trimmed },
    });
    return res.data || { books: [], authors: [], categories: [], keywords: [] };
  },

  // BOK-05: Chi tiết sách theo slug
  getBookDetail: async (slug: string): Promise<BookDetailDto> => {
    const res = await axiosClient.get<BookDetailDto>(`/books/${encodeURIComponent(slug)}`);
    return res.data;
  },

  // BOK-06: Danh sách Sách liên quan theo slug
  getRelatedBooks: async (slug: string, limit = 8): Promise<BookCardDto[]> => {
    const res = await axiosClient.get<BookCardDto[]>(`/books/${encodeURIComponent(slug)}/related`, {
      params: { limit },
    });
    return res.data || [];
  },

  // BOK-07: Danh sách Đánh giá công khai của sách theo slug
  getBookReviews: async (
    slug: string,
    params: BookReviewFilterParams = {}
  ): Promise<PageResponse<BookReviewDto>> => {
    const res = await axiosClient.get<PageResponse<BookReviewDto>>(
      `/books/${encodeURIComponent(slug)}/reviews`,
      {
        params: {
          rating: params.rating,
          hasContent: params.hasContent,
          page: params.page ?? 0,
          size: params.size ?? 10,
          sort: params.sort ?? 'createdAt,desc',
        },
      }
    );
    return res.data;
  },

  // AUT-01: Danh sách Tác giả công khai
  getAuthors: async (params: { page?: number; size?: number } = {}): Promise<PageResponse<AuthorCardDto>> => {
    const res = await axiosClient.get<PageResponse<AuthorCardDto>>('/authors', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
    });
    return res.data;
  },

  // AUT-02: Chi tiết Tác giả & Top tác phẩm theo slug
  getAuthorBySlug: async (slug: string): Promise<AuthorDetailDto> => {
    const res = await axiosClient.get<AuthorDetailDto>(`/authors/${encodeURIComponent(slug)}`);
    return res.data;
  },

  // PUB-01: Danh sách Nhà xuất bản công khai
  getPublishers: async (
    params: { page?: number; size?: number } = {}
  ): Promise<PageResponse<PublisherCardDto>> => {
    const res = await axiosClient.get<PageResponse<PublisherCardDto>>('/publishers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
    });
    return res.data;
  },

  // PUB-02: Chi tiết Nhà xuất bản & Top tác phẩm theo slug
  getPublisherBySlug: async (slug: string): Promise<PublisherDetailDto> => {
    const res = await axiosClient.get<PublisherDetailDto>(`/publishers/${encodeURIComponent(slug)}`);
    return res.data;
  },

  // MED-01: Tải lên một ảnh đơn lẻ
  uploadMediaSingle: async (file: File, folder: MediaFolder = 'BOOKS'): Promise<MediaUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    const res = await axiosClient.post<MediaUploadResponse>('/media/upload/single', formData);
    return res.data;
  },

  // MED-02: Tải lên hàng loạt ảnh kéo thả (1 - 10 ảnh)
  uploadMediaBatch: async (
    files: File[],
    folder: MediaFolder = 'BOOKS'
  ): Promise<MediaBatchUploadResponse> => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('folder', folder);
    const res = await axiosClient.post<MediaBatchUploadResponse>('/media/upload/batch', formData);
    return res.data;
  },

  // ==========================================
  // Scaffold methods (upgraded in Phase 4 & 5)
  // ==========================================
  createReview: async (payload: CreateReviewRequest): Promise<BookReviewDto> => {
    const res = await axiosClient.post<BookReviewDto>('/me/reviews', payload);
    return res.data;
  },

  getAdminBooks: async (
    params: { page?: number; size?: number; search?: string } = {}
  ): Promise<PageResponse<AdminBookDto>> => {
    const res = await axiosClient.get<PageResponse<AdminBookDto>>('/admin/books', {
      params,
    });
    return res.data;
  },

  createAdminBook: async (payload: CreateAdminBookRequest): Promise<AdminBookDto> => {
    const res = await axiosClient.post<AdminBookDto>('/admin/books', payload);
    return res.data;
  },

  updateAdminBook: async (id: number, payload: Partial<CreateAdminBookRequest>): Promise<AdminBookDto> => {
    const res = await axiosClient.put<AdminBookDto>(`/admin/books/${id}`, payload);
    return res.data;
  },

  toggleBookStatus: async (id: number): Promise<void> => {
    await axiosClient.patch<null>(`/admin/books/${id}/status`);
  },
};
