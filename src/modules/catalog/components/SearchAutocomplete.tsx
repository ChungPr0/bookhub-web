import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Loader2, User, FolderTree, TrendingUp, X } from 'lucide-react';
import { catalogApi } from '../api/catalogApi';
import { BookSuggestResponse } from '../types/catalog.types';
import { formatVND } from '@/core/utils/currency';

const EMPTY_SUGGESTIONS: BookSuggestResponse = {
  books: [],
  authors: [],
  categories: [],
  keywords: [],
};

export const SearchAutocomplete: React.FC = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<BookSuggestResponse>(EMPTY_SUGGESTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const urlKeyword =
    location.pathname === '/books'
      ? new URLSearchParams(location.search).get('keyword') || ''
      : null;
  const [prevUrlKeyword, setPrevUrlKeyword] = useState<string | null>(urlKeyword);
  if (urlKeyword !== prevUrlKeyword) {
    setPrevUrlKeyword(urlKeyword);
    if (urlKeyword !== null) {
      setQuery(urlKeyword);
      if (!urlKeyword) {
        setSuggestions(EMPTY_SUGGESTIONS);
        setIsOpen(false);
      }
    }
  }

  const hasAnySuggestions =
    suggestions.books.length > 0 ||
    suggestions.authors.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.keywords.length > 0;

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setSuggestions(EMPTY_SUGGESTIONS);
      setIsLoading(false);
      setIsOpen(false);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let cancelled = false;
    const timeoutId = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await catalogApi.getBookSuggestions(trimmed);
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(true);
        }
      } catch {
        if (!cancelled) {
          setSuggestions(EMPTY_SUGGESTIONS);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectBook = (slug: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/books/${slug}`);
  };

  const handleSelectAuthor = (slug: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/authors/${slug}`);
  };

  const handleSelectCategory = (slug: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/books?categorySlug=${encodeURIComponent(slug)}`);
  };

  const handleSelectKeyword = (kw: string) => {
    setIsOpen(false);
    setQuery(kw);
    navigate(`/books?keyword=${encodeURIComponent(kw)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsOpen(false);
    navigate(`/books?keyword=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => hasAnySuggestions && setIsOpen(true)}
          placeholder="Tìm tên sách, tác giả, ISBN..."
          className="w-full h-10 pl-9 pr-12 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 transition-colors duration-150 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600/15"
          aria-label="Tìm kiếm sách"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {isLoading && <Loader2 className="w-4 h-4 text-blue-600 animate-spin mr-1" />}
          {!isLoading && query && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
              aria-label="Xóa từ khóa"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </form>

      {/* Autocomplete Dropdown */}
      {isOpen && hasAnySuggestions && (
        <div className="absolute left-0 right-0 top-12 z-50 rounded-xl border border-slate-200 bg-white p-2.5 shadow-lg max-h-[460px] overflow-y-auto space-y-2.5">
          {/* Books */}
          {suggestions.books.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-3xs font-bold uppercase tracking-wider text-slate-400">
                Sách gợi ý ({suggestions.books.length})
              </p>
              <div className="space-y-0.5">
                {suggestions.books.map((item) => {
                  const authorLabel =
                    item.authors && item.authors.length > 0
                      ? item.authors.map((a) => a.name).join(', ')
                      : '';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectBook(item.slug)}
                      className="w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-blue-50/70 transition-colors duration-150 cursor-pointer"
                    >
                      <img
                        src={
                          item.thumbnailUrl ||
                          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100'
                        }
                        alt={item.title}
                        className="w-9 h-12 object-cover rounded-md border border-slate-200 bg-slate-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-bold text-slate-900 truncate">{item.title}</h5>
                        {authorLabel && (
                          <p className="text-2xs text-slate-500 truncate mt-0.5">{authorLabel}</p>
                        )}
                      </div>
                      <div className="text-xs font-bold text-blue-600 tabular-nums shrink-0">
                        {formatVND(item.salePrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Authors */}
          {suggestions.authors.length > 0 && (
            <div className="border-t border-slate-100 pt-2">
              <p className="px-2.5 py-1 text-3xs font-bold uppercase tracking-wider text-slate-400">
                Tác giả
              </p>
              <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                {suggestions.authors.map((author) => (
                  <button
                    key={author.id}
                    type="button"
                    onClick={() => handleSelectAuthor(author.slug)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 text-xs font-medium text-slate-700 transition-colors duration-150 cursor-pointer max-w-full"
                  >
                    <User className="w-3 h-3 shrink-0" />
                    <span className="truncate">{author.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Categories */}
          {suggestions.categories.length > 0 && (
            <div className="border-t border-slate-100 pt-2">
              <p className="px-2.5 py-1 text-3xs font-bold uppercase tracking-wider text-slate-400">
                Danh mục
              </p>
              <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                {suggestions.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.slug)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/70 border border-blue-100 hover:bg-blue-100 text-xs font-medium text-blue-700 transition-colors duration-150 cursor-pointer max-w-full"
                  >
                    <FolderTree className="w-3 h-3 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Keywords */}
          {suggestions.keywords.length > 0 && (
            <div className="border-t border-slate-100 pt-2">
              <p className="px-2.5 py-1 text-3xs font-bold uppercase tracking-wider text-slate-400">
                Từ khóa phổ biến
              </p>
              <div className="space-y-0.5">
                {suggestions.keywords.map((kw, idx) => (
                  <button
                    key={`${kw}-${idx}`}
                    type="button"
                    onClick={() => handleSelectKeyword(kw)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-blue-50/70 hover:text-blue-600 transition-colors duration-150 cursor-pointer text-left"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{kw}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
