import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AdminAuthorDetailDto,
  AdminAuthorDto,
  AdminBookDetailDto,
  AdminBookFilterParams,
  AdminBookListItemDto,
  AdminCategoryDto,
  AdminCategoryTreeDto,
  AdminPublisherDetailDto,
  AdminPublisherDto,
  BookStatus,
  CreateBookPayload,
  SaveAuthorRequest,
  SaveCategoryRequest,
  SavePublisherRequest,
  UpdateBookPayload,
} from '../types/adminCatalog.types';

export const adminCatalogApi = {
  // ==========================================
  // CATEGORIES (ACT-01 .. ACT-04)
  // ==========================================
  getCategoryTree: async (): Promise<AdminCategoryTreeDto[]> => {
    const res = await axiosClient.get<AdminCategoryTreeDto[]>('/admin/categories/tree');
    return res.data;
  },

  createCategory: async (payload: SaveCategoryRequest): Promise<AdminCategoryDto> => {
    const res = await axiosClient.post<AdminCategoryDto>('/admin/categories', payload);
    return res.data;
  },

  updateCategory: async (id: number, payload: SaveCategoryRequest): Promise<AdminCategoryDto> => {
    const res = await axiosClient.put<AdminCategoryDto>(`/admin/categories/${id}`, payload);
    return res.data;
  },

  deleteCategory: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/categories/${id}`);
  },

  // ==========================================
  // AUTHORS (AAU-01 .. AAU-05)
  // ==========================================
  getAuthors: async (
    params: { keyword?: string; page?: number; size?: number; sort?: string } = {}
  ): Promise<PageResponse<AdminAuthorDto>> => {
    const res = await axiosClient.get<PageResponse<AdminAuthorDto>>('/admin/authors', { params });
    return res.data;
  },

  getAuthorDetail: async (id: number): Promise<AdminAuthorDetailDto> => {
    const res = await axiosClient.get<AdminAuthorDetailDto>(`/admin/authors/${id}`);
    return res.data;
  },

  createAuthor: async (payload: SaveAuthorRequest): Promise<AdminAuthorDto> => {
    const res = await axiosClient.post<AdminAuthorDto>('/admin/authors', payload);
    return res.data;
  },

  updateAuthor: async (id: number, payload: SaveAuthorRequest): Promise<AdminAuthorDto> => {
    const res = await axiosClient.put<AdminAuthorDto>(`/admin/authors/${id}`, payload);
    return res.data;
  },

  deleteAuthor: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/authors/${id}`);
  },

  // ==========================================
  // PUBLISHERS (APB-01 .. APB-05)
  // ==========================================
  getPublishers: async (
    params: { keyword?: string; page?: number; size?: number; sort?: string } = {}
  ): Promise<PageResponse<AdminPublisherDto>> => {
    const res = await axiosClient.get<PageResponse<AdminPublisherDto>>('/admin/publishers', {
      params,
    });
    return res.data;
  },

  getPublisherDetail: async (id: number): Promise<AdminPublisherDetailDto> => {
    const res = await axiosClient.get<AdminPublisherDetailDto>(`/admin/publishers/${id}`);
    return res.data;
  },

  createPublisher: async (payload: SavePublisherRequest): Promise<AdminPublisherDto> => {
    const res = await axiosClient.post<AdminPublisherDto>('/admin/publishers', payload);
    return res.data;
  },

  updatePublisher: async (
    id: number,
    payload: SavePublisherRequest
  ): Promise<AdminPublisherDto> => {
    const res = await axiosClient.put<AdminPublisherDto>(`/admin/publishers/${id}`, payload);
    return res.data;
  },

  deletePublisher: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/publishers/${id}`);
  },

  // ==========================================
  // BOOKS (ABK-01 .. ABK-06)
  // ==========================================
  getBooks: async (
    params: AdminBookFilterParams = {}
  ): Promise<PageResponse<AdminBookListItemDto>> => {
    const res = await axiosClient.get<PageResponse<AdminBookListItemDto>>('/admin/books', {
      params,
    });
    return res.data;
  },

  getBookDetail: async (id: number): Promise<AdminBookDetailDto> => {
    const res = await axiosClient.get<AdminBookDetailDto>(`/admin/books/${id}`);
    return res.data;
  },

  createBook: async (payload: CreateBookPayload): Promise<AdminBookDetailDto> => {
    const res = await axiosClient.post<AdminBookDetailDto>('/admin/books', payload);
    return res.data;
  },

  updateBook: async (id: number, payload: UpdateBookPayload): Promise<AdminBookDetailDto> => {
    const res = await axiosClient.put<AdminBookDetailDto>(`/admin/books/${id}`, payload);
    return res.data;
  },

  updateBookStatus: async (id: number, status: BookStatus): Promise<void> => {
    await axiosClient.patch<null>(`/admin/books/${id}/status`, { status });
  },

  deleteBook: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/books/${id}`);
  },
};
