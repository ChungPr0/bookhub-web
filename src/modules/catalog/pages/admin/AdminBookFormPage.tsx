import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAdminBookDetailQuery,
  useAdminCategoryTreeQuery,
  useAdminAuthorsQuery,
  useAdminPublishersQuery,
  useCreateBookMutation,
  useUpdateBookMutation,
} from '../../hooks/useAdminCatalogQueries';
import {
  AdminBookDetailDto,
  AdminCategoryTreeDto,
  BookStatus,
  CreateBookPayload,
} from '../../types/adminCatalog.types';
import { CoverType } from '../../types/catalog.types';
import { catalogApi } from '../../api/catalogApi';
import { cn } from '@/core/utils/cn';

const CURRENT_YEAR = new Date().getFullYear();

const PRESET_LANGUAGE_OPTIONS = [
  { label: 'Tiếng Việt', value: 'VI' },
  { label: 'Tiếng Anh', value: 'EN' },
  { label: 'Tiếng Trung', value: 'CN' },
  { label: 'Tiếng Nhật', value: 'JA' },
  { label: 'Tiếng Hàn', value: 'KR' },
  { label: 'Tiếng Pháp', value: 'FR' },
  { label: 'Tiếng Đức', value: 'DE' },
  { label: 'Song ngữ Anh-Việt', value: 'VI-EN' },
];
const CUSTOM_LANGUAGE_VALUE = '__CUSTOM__';

function flattenCategoryOptions(
  nodes: AdminCategoryTreeDto[],
  level = 0
): Array<{ value: string; label: string }> {
  const result: Array<{ value: string; label: string }> = [];
  for (const n of nodes) {
    result.push({ value: String(n.id), label: `${'— '.repeat(level)}${n.name}` });
    if (n.children && n.children.length > 0) {
      result.push(...flattenCategoryOptions(n.children, level + 1));
    }
  }
  return result;
}

interface BookFormInnerProps {
  initial?: AdminBookDetailDto | null;
  categoryOptions: Array<{ value: string; label: string }>;
  authorOptions: Array<{ id: number; name: string }>;
  publisherOptions: Array<{ value: string; label: string }>;
  isPending: boolean;
  onRefreshDetail?: () => void;
  onSubmitPayload: (payload: CreateBookPayload, version?: number) => void;
}

const BookFormInner: React.FC<BookFormInnerProps> = ({
  initial,
  categoryOptions,
  authorOptions,
  publisherOptions,
  isPending,
  onRefreshDetail,
  onSubmitPayload,
}) => {
  const navigate = useNavigate();
  const isEdit = Boolean(initial);

  const [title, setTitle] = useState(initial?.title || '');
  const [isbn, setIsbn] = useState(initial?.isbn || '');
  const [categoryId, setCategoryId] = useState(
    initial?.category?.id ? String(initial.category.id) : categoryOptions[0]?.value || ''
  );
  const [publisherId, setPublisherId] = useState(
    initial?.publisher?.id ? String(initial.publisher.id) : publisherOptions[0]?.value || ''
  );
  const [authorIds, setAuthorIds] = useState<number[]>(
    initial?.authors?.map((a) => a.id) || (authorOptions[0] ? [authorOptions[0].id] : [])
  );
  const [translator, setTranslator] = useState(initial?.translator || '');
  const [publicationYear, setPublicationYear] = useState(
    String(initial?.publicationYear ?? CURRENT_YEAR)
  );
  const initialLang = initial?.language?.trim() || 'VI';
  const isInitialPresetLang = PRESET_LANGUAGE_OPTIONS.some((opt) => opt.value === initialLang);
  const [languageSelect, setLanguageSelect] = useState(
    isInitialPresetLang ? initialLang : CUSTOM_LANGUAGE_VALUE
  );
  const [customLanguage, setCustomLanguage] = useState(isInitialPresetLang ? '' : initialLang);
  const [pageCount, setPageCount] = useState(String(initial?.pageCount ?? 200));
  const [coverType, setCoverType] = useState<CoverType>(initial?.coverType || 'PAPERBACK');
  const [dimensions, setDimensions] = useState(initial?.dimensions || '13 x 20.5 cm');
  const [weightGram, setWeightGram] = useState(String(initial?.weightGram ?? 300));
  const [originalPrice, setOriginalPrice] = useState(String(initial?.originalPrice ?? 100000));
  const [salePrice, setSalePrice] = useState(String(initial?.salePrice ?? 85000));
  const [lowStockThreshold, setLowStockThreshold] = useState(
    String(initial?.lowStockThreshold ?? 10)
  );
  const [status, setStatus] = useState<BookStatus>(initial?.status || 'ACTIVE');
  const [description, setDescription] = useState(initial?.description || '');
  const [images, setImages] = useState<string[]>(
    initial?.images?.map((img) => img.url) || []
  );
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const toggleAuthor = (id: number) => {
    setAuthorIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : prev.length < 10 ? [...prev, id] : prev
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 10 - images.length;
    if (remainingSlots <= 0) {
      toast.warning('Tối đa 10 hình ảnh cho mỗi cuốn sách.');
      return;
    }

    setIsUploading(true);
    try {
      const fileArray = Array.from(files).slice(0, remainingSlots);
      const uploaded =
        fileArray.length === 1
          ? [(await catalogApi.uploadMediaSingle(fileArray[0], 'BOOKS')).url]
          : (await catalogApi.uploadMediaBatch(fileArray, 'BOOKS')).items.map((item) => item.url);
      setImages((prev) => [...prev, ...uploaded]);
      toast.success(`Tải lên ${uploaded.length} ảnh thành công`);
    } catch {
      toast.error('Lỗi khi tải ảnh lên.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (images.length >= 10) {
      toast.warning('Tối đa 10 hình ảnh.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const origPriceNum = Number(originalPrice);
    const salePriceNum = Number(salePrice);

    if (trimmedTitle.length < 2) {
      setFormError('Tên sách phải tối thiểu 2 ký tự.');
      return;
    }
    if (authorIds.length === 0) {
      setFormError('Vui lòng chọn ít nhất 1 tác giả.');
      return;
    }
    if (!categoryId || !publisherId) {
      setFormError('Vui lòng chọn danh mục và nhà xuất bản.');
      return;
    }
    if (origPriceNum < 1000 || salePriceNum < 1000) {
      setFormError('Giá gốc và giá bán tối thiểu 1.000 ₫.');
      return;
    }
    if (salePriceNum > origPriceNum) {
      setFormError('Giá bán thực tế không được lớn hơn giá gốc.');
      return;
    }
    if (images.length === 0) {
      setFormError('Vui lòng tải lên ít nhất 1 hình ảnh bìa sách.');
      return;
    }

    const resolvedLanguage =
      languageSelect === CUSTOM_LANGUAGE_VALUE ? customLanguage.trim() : languageSelect;
    if (!resolvedLanguage) {
      setFormError('Vui lòng nhập ngôn ngữ của sách.');
      return;
    }

    setFormError('');
    const payload: CreateBookPayload = {
      isbn: isbn.trim() || undefined,
      title: trimmedTitle,
      authorIds,
      categoryId: Number(categoryId),
      publisherId: Number(publisherId),
      translator: translator.trim() || undefined,
      publicationYear: publicationYear ? Number(publicationYear) : undefined,
      language: resolvedLanguage,
      pageCount: pageCount ? Number(pageCount) : undefined,
      coverType,
      dimensions: dimensions.trim() || undefined,
      weightGram: weightGram ? Number(weightGram) : undefined,
      originalPrice: origPriceNum,
      salePrice: salePriceNum,
      description: description.trim() || undefined,
      lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 0),
      status,
      images,
    };

    onSubmitPayload(payload, initial?.version);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && <Alert variant="error">{formError}</Alert>}

      {isEdit && initial && (
        <Alert variant="info">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Tồn kho hiện tại:{' '}
              <strong className="text-slate-900">{initial.stockQuantity}</strong> • Phiên bản:{' '}
              <strong className="font-mono text-slate-900">v{initial.version}</strong>
            </span>
            {onRefreshDetail && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRefreshDetail}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Tải lại
              </Button>
            )}
          </div>
        </Alert>
      )}

      {/* Basic Info Card */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
          Thông tin cơ bản
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Tên sách"
            placeholder="VD: Đắc Nhân Tâm"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Mã ISBN"
            helperText="10 hoặc 13 chữ số, có thể nhập dấu -"
            placeholder="978-604-562-987-0"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
          />
          <Select
            label="Danh mục"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={categoryOptions}
          />
          <Select
            label="Nhà xuất bản"
            required
            value={publisherId}
            onChange={(e) => setPublisherId(e.target.value)}
            options={publisherOptions}
          />
        </div>

        {/* Multi-Author Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Tác giả ({authorIds.length} đã chọn) <span className="text-rose-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50/70">
            {authorOptions.map((a) => {
              const selected = authorIds.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAuthor(a.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer border',
                    selected
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600'
                  )}
                >
                  {a.name}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Pricing & Inventory Config */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
          Giá bán &amp; Cấu hình
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Input
            label="Giá gốc (₫)"
            type="number"
            required
            min={1000}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
          />
          <Input
            label="Giá bán (₫)"
            type="number"
            required
            min={1000}
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
          />
          <Input
            label="Ngưỡng tồn thấp"
            type="number"
            min={0}
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
          />
          <Select
            label="Trạng thái"
            value={status}
            onChange={(e) => setStatus(e.target.value as BookStatus)}
            options={[
              { label: 'Đang bán', value: 'ACTIVE' },
              { label: 'Tạm ngưng', value: 'INACTIVE' },
            ]}
          />
        </div>
        {!isEdit && (
          <p className="text-2xs text-slate-500">
            Tồn kho ban đầu của sách mới là 0 và sẽ tăng thông qua phiếu nhập kho.
          </p>
        )}
      </Card>

      {/* Technical Specs & Description */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
          Thông số &amp; Nội dung
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Dịch giả"
            value={translator}
            onChange={(e) => setTranslator(e.target.value)}
          />
          <Input
            label="Năm xuất bản"
            type="number"
            min={1800}
            max={CURRENT_YEAR + 1}
            value={publicationYear}
            onChange={(e) => setPublicationYear(e.target.value)}
          />
          <Select
            label="Ngôn ngữ"
            value={languageSelect}
            onChange={(e) => setLanguageSelect(e.target.value)}
            options={[
              ...PRESET_LANGUAGE_OPTIONS,
              { label: 'Khác', value: CUSTOM_LANGUAGE_VALUE },
            ]}
          />
          {languageSelect === CUSTOM_LANGUAGE_VALUE && (
            <Input
              label="Nhập ngôn ngữ khác"
              placeholder="VD: Tiếng Tây Ban Nha, Tiếng Nga..."
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value)}
              maxLength={50}
              required
            />
          )}
          <Select
            label="Hình thức bìa"
            value={coverType}
            onChange={(e) => setCoverType(e.target.value as CoverType)}
            options={[
              { label: 'Bìa mềm', value: 'PAPERBACK' },
              { label: 'Bìa cứng', value: 'HARDCOVER' },
            ]}
          />
          <Input
            label="Số trang"
            type="number"
            min={1}
            value={pageCount}
            onChange={(e) => setPageCount(e.target.value)}
          />
          <Input
            label="Khối lượng (gram)"
            type="number"
            min={1}
            value={weightGram}
            onChange={(e) => setWeightGram(e.target.value)}
          />
        </div>

        <Input
          label="Kích thước"
          placeholder="VD: 13 x 20.5 cm"
          value={dimensions}
          onChange={(e) => setDimensions(e.target.value)}
        />

        <Textarea
          label="Mô tả nội dung"
          rows={5}
          placeholder="Tóm tắt nội dung cuốn sách..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Card>

      {/* Media Upload Dropzone */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="border-b border-slate-100 pb-2.5">
          <h3 className="text-sm font-bold text-slate-900">Hình ảnh sách</h3>
          <p className="text-2xs text-slate-500 mt-0.5">
            Ảnh đầu tiên làm ảnh bìa, tối đa 10 ảnh.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative w-24 h-32 rounded-lg overflow-hidden border border-slate-200 bg-slate-50"
            >
              <img src={url} alt={`Book ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute bottom-0 inset-x-0 bg-blue-600 text-white text-3xs font-semibold text-center py-0.5">
                  Ảnh bìa
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 h-6 w-6 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-colors duration-150 cursor-pointer"
                aria-label="Xóa ảnh"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {images.length < 10 && (
            <label className="w-24 h-32 rounded-lg border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/50 flex flex-col items-center justify-center text-slate-500 hover:text-blue-600 cursor-pointer transition-colors duration-150">
              <Upload className="w-5 h-5 mb-1" />
              <span className="text-2xs font-semibold">
                {isUploading ? 'Đang tải...' : 'Tải ảnh'}
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Hoặc dán URL hình ảnh..."
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleAddManualUrl}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Thêm URL
          </Button>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => navigate('/admin/books')}
          disabled={isPending}
        >
          Hủy
        </Button>
        <Button type="submit" size="md" isLoading={isPending} disabled={isUploading}>
          Lưu sách
        </Button>
      </div>
    </form>
  );
};

export const AdminBookFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const bookId = Number(id || 0);
  const navigate = useNavigate();

  const {
    data: bookDetail,
    isLoading: isLoadingBook,
    refetch: refetchBook,
  } = useAdminBookDetailQuery(bookId, isEdit);

  const { data: categoryTree = [], isLoading: isLoadingCategories } = useAdminCategoryTreeQuery();
  const { data: authorsPage, isLoading: isLoadingAuthors } = useAdminAuthorsQuery({
    page: 0,
    size: 100,
  });
  const { data: publishersPage, isLoading: isLoadingPublishers } = useAdminPublishersQuery({
    page: 0,
    size: 100,
  });

  const createMutation = useCreateBookMutation();
  const updateMutation = useUpdateBookMutation(bookId);

  const categoryOptions = useMemo(() => flattenCategoryOptions(categoryTree), [categoryTree]);
  const authorOptions = useMemo(
    () => (authorsPage?.items || []).map((a) => ({ id: a.id, name: a.name })),
    [authorsPage]
  );
  const publisherOptions = useMemo(
    () => (publishersPage?.items || []).map((p) => ({ value: String(p.id), label: p.name })),
    [publishersPage]
  );

  const isLoadingReference =
    isLoadingCategories || isLoadingAuthors || isLoadingPublishers || (isEdit && isLoadingBook);

  const handleSubmitPayload = (payload: CreateBookPayload, version?: number) => {
    if (isEdit) {
      updateMutation.mutate(
        { ...payload, version: version ?? 0 },
        {
          onSuccess: () => navigate('/admin/books'),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate('/admin/books'),
      });
    }
  };

  return (
    <div className="space-y-5 max-w-4xl pb-16">
      <PageHeader
        breadcrumb={
          <Breadcrumb
            showHome={false}
            items={[
              { label: 'Sách', to: '/admin/books' },
              { label: isEdit ? 'Chỉnh sửa' : 'Thêm mới' },
            ]}
          />
        }
        title={isEdit ? 'Chỉnh sửa sách' : 'Thêm sách mới'}
        description="Cập nhật thông tin sách, tác giả, xuất bản và hình ảnh hiển thị"
      />

      {isLoadingReference ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <BookFormInner
          key={isEdit ? `${bookDetail?.id}-${bookDetail?.version}` : 'create-new'}
          initial={isEdit ? bookDetail : null}
          categoryOptions={categoryOptions}
          authorOptions={authorOptions}
          publisherOptions={publisherOptions}
          isPending={createMutation.isPending || updateMutation.isPending}
          onRefreshDetail={isEdit ? () => refetchBook() : undefined}
          onSubmitPayload={handleSubmitPayload}
        />
      )}
    </div>
  );
};
