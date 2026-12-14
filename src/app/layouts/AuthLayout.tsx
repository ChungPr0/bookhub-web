import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { AuthShell } from '@/modules/auth/components/AuthShell';

const CURRENT_YEAR = new Date().getFullYear();

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto pt-1 pb-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>
        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>BookHub</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <AuthShell isModal={false}>
          <Outlet />
        </AuthShell>
      </div>

      <p className="text-center text-2xs text-slate-400 pt-4">
        BookHub &copy; {CURRENT_YEAR}
      </p>
    </div>
  );
};
