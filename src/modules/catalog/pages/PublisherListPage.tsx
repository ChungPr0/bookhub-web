import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, BookOpen, Globe, MapPin, ChevronRight } from 'lucide-react';
import { usePublishersQuery } from '../hooks/useCatalogQueries';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export const PublisherListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : 0;

  const { data, isLoading } = usePublishersQuery(page, 20);
  const publishers = data?.items || [];
  const pageMeta = data?.page;

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Nhà xuất bản' }]} />}
        title="Nhà xuất bản"
        description={
          pageMeta
            ? `${pageMeta.totalElements.toLocaleString('vi-VN')} nhà xuất bản đối tác tại BookHub`
            : 'Đang tải danh sách nhà xuất bản...'
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-3">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </Card>
          ))}
        </div>
      ) : publishers.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-6 h-6" />}
          title="Chưa có thông tin nhà xuất bản"
          description="Danh sách nhà xuất bản đang được cập nhật."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {publishers.map((pub) => (
              <Link
                key={pub.id}
                to={`/publishers/${encodeURIComponent(pub.slug)}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-blue-400 transition-colors duration-150"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-150 truncate">
                      {pub.name}
                    </h3>
                    <Badge variant="info" size="sm" className="shrink-0">
                      <BookOpen className="w-3 h-3" /> {pub.bookCount}
                    </Badge>
                  </div>

                  {pub.address && (
                    <p className="text-xs text-slate-500 flex items-start gap-1.5 line-clamp-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{pub.address}</span>
                    </p>
                  )}

                  {pub.website && (
                    <p className="text-xs text-blue-600 flex items-center gap-1.5 truncate">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{pub.website}</span>
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-100 text-xs font-semibold text-blue-600 flex items-center justify-between">
                  <span>Xem ấn phẩm</span>
                  <ChevronRight className="w-4 h-4" />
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
