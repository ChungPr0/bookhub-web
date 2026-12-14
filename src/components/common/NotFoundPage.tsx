import React from 'react';
import { Link } from 'react-router-dom';
import { BookX, Home, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-14">
      <div className="w-16 h-16 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-5">
        <BookX className="w-8 h-8 stroke-[1.5]" />
      </div>
      <span className="text-xs font-mono font-semibold text-blue-600 mb-1.5">Lỗi 404</span>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
        Không tìm thấy trang
      </h1>
      <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
        Đường dẫn có thể đã thay đổi hoặc nội dung bạn tìm không còn tồn tại.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary" leftIcon={<Home className="w-4 h-4" />}>
            Về trang chủ
          </Button>
        </Link>
        <Link to="/books">
          <Button variant="outline" leftIcon={<Compass className="w-4 h-4" />}>
            Xem kho sách
          </Button>
        </Link>
      </div>
    </div>
  );
};
