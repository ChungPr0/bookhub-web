import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, BookOpen } from 'lucide-react';
import { useAuthorsQuery } from '../hooks/useCatalogQueries';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export const AuthorListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : 0;

  const { data, isLoading } = useAuthorsQuery(page, 20);
  const authors = data?.items || [];
  const pageMeta = data?.page;

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Tác giả' }]} />}
        title="Tác giả"
        description={
          pageMeta
            ? `${pageMeta.totalElements.toLocaleString('vi-VN')} tác giả tại BookHub`
            : 'Đang tải danh sách tác giả...'
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-3">
              <Skeleton className="w-20 h-20 rounded-full mx-auto" />
              <Skeleton className="h-4 w-3/4 mx-auto" />
              <Skeleton className="h-3 w-1/2 mx-auto" />
            </Card>
          ))}
        </div>
      ) : authors.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="Chưa có thông tin tác giả"
          description="Danh sách tác giả đang được cập nhật."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {authors.map((author) => (
              <Link
                key={author.id}
                to={`/authors/${encodeURIComponent(author.slug)}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 flex flex-col items-center text-center gap-3 hover:border-blue-400 transition-colors duration-150"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-50 text-blue-600 font-bold text-2xl flex items-center justify-center border border-blue-100">
                  {author.avatarUrl ? (
                    <img
                      src={author.avatarUrl}
                      alt={author.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    author.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="space-y-1 min-w-0 w-full">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-150 truncate">
                    {author.name}
                  </h3>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>{author.bookCount} tác phẩm</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {pageMeta && pageMeta.totalPages > 1 && (
            <Pagination page={pageMeta} onPageChange={handlePageChange} />
          )}
        </>
      )}
    </div>
  );
};
