import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, ChevronDown, ChevronRight, BookOpen, Users, Building2 } from 'lucide-react';
import { useCategoryTreeQuery } from '../hooks/useCatalogQueries';
import { CategoryNode } from '../types/catalog.types';
import { cn } from '@/core/utils/cn';

export const CategoryMegaMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryNode | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: categories = [] } = useCategoryTreeQuery();

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const displayedCategory = activeCategory || categories[0] || null;

  return (
    <div ref={menuRef} className="relative hidden lg:block shrink-0">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (!activeCategory && categories.length > 0) {
            setActiveCategory(categories[0]);
          }
        }}
        className={cn(
          'h-10 flex items-center gap-2 px-3.5 rounded-lg text-sm font-semibold transition-colors duration-150 cursor-pointer border',
          isOpen
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50/70 hover:text-blue-700 hover:border-blue-200'
        )}
        aria-expanded={isOpen}
      >
        <LayoutGrid className="w-4 h-4 text-blue-600" />
        <span>Danh mục</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-12 z-50 flex flex-col rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden w-[680px]">
          {categories.length > 0 ? (
            <div className="flex min-h-[320px]">
              {/* Level 1 List */}
              <div className="w-60 border-r border-slate-200 bg-slate-50/70 p-2.5 space-y-1 max-h-[380px] overflow-y-auto">
                {categories.map((cat) => {
                  const isActive = displayedCategory?.id === cat.id;
                  return (
                    <Link
                      key={cat.id}
                      to={`/books?categorySlug=${encodeURIComponent(cat.slug)}`}
                      onMouseEnter={() => setActiveCategory(cat)}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors duration-150',
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 hover:bg-white hover:text-blue-600'
                      )}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-85" />
                        <span className="truncate">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {cat.bookCount > 0 && (
                          <span
                            className={cn(
                              'text-3xs font-bold px-1.5 py-0.5 rounded-md tabular-nums',
                              isActive
                                ? 'bg-blue-500 text-white'
                                : 'bg-slate-200/80 text-slate-600'
                            )}
                          >
                            {cat.bookCount}
                          </span>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Level 2 & 3 Content */}
              <div className="flex-1 p-5 bg-white overflow-y-auto max-h-[380px]">
                {displayedCategory && (
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4 gap-3">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">{displayedCategory.name}</span>
                        <span className="text-xs font-medium text-slate-400 tabular-nums shrink-0">
                          ({displayedCategory.bookCount})
                        </span>
                      </h4>
                      <Link
                        to={`/books?categorySlug=${encodeURIComponent(displayedCategory.slug)}`}
                        onClick={() => setIsOpen(false)}
                        className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold shrink-0"
                      >
                        Xem tất cả
                      </Link>
                    </div>

                    {displayedCategory.children && displayedCategory.children.length > 0 ? (
                      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                        {displayedCategory.children.map((subCat) => (
                          <div key={subCat.id} className="space-y-1.5">
                            <Link
                              to={`/books?categorySlug=${encodeURIComponent(subCat.slug)}`}
                              onClick={() => setIsOpen(false)}
                              className="text-xs font-bold text-slate-800 hover:text-blue-600 transition-colors duration-150 flex items-center justify-between gap-1"
                            >
                              <span className="truncate">{subCat.name}</span>
                              {subCat.bookCount > 0 && (
                                <span className="text-3xs font-medium text-slate-400 tabular-nums shrink-0">
                                  ({subCat.bookCount})
                                </span>
                              )}
                            </Link>
                            {subCat.children && subCat.children.length > 0 && (
                              <div className="space-y-1 pl-2.5 border-l-2 border-blue-100">
                                {subCat.children.map((leafCat) => (
                                  <Link
                                    key={leafCat.id}
                                    to={`/books?categorySlug=${encodeURIComponent(leafCat.slug)}`}
                                    onClick={() => setIsOpen(false)}
                                    className="text-2xs text-slate-500 hover:text-blue-600 block truncate transition-colors duration-150"
                                  >
                                    {leafCat.name}
                                    {leafCat.bookCount > 0 ? ` (${leafCat.bookCount})` : ''}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-slate-500">
                        Khám phá các đầu sách thuộc danh mục{' '}
                        <strong className="text-slate-800">{displayedCategory.name}</strong>.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">Đang tải danh mục...</div>
          )}

          {/* Footer Quick Links */}
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-5">
              <Link
                to="/authors"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-blue-600 transition-colors duration-150"
              >
                <Users className="w-3.5 h-3.5 text-blue-600" /> Tác giả
              </Link>
              <Link
                to="/publishers"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-blue-600 transition-colors duration-150"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-600" /> Nhà xuất bản
              </Link>
            </div>
            <Link
              to="/books"
              onClick={() => setIsOpen(false)}
              className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Xem kho sách
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
