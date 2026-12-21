import { formatClass } from '../utils/classLabel';
import EmptyArt from './EmptyArt';
import PendingRows from './PendingRows';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { Search, X, GraduationCap, UserCog, Users, School } from 'lucide-react';

const ResultGroup = ({ handleResultClick, title, items, type, icon: Icon }) => {
  if (!items?.length) return null;
  return (
    <div className="mb-2">
      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 px-3 py-2 uppercase tracking-wider">{title}</p>
      {items.map(item => (
        <button key={item._id} onClick={() => handleResultClick(type)}
          className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-zinc-100 dark:hover:bg-white/[0.04] rounded-lg text-left transition-colors">
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.06] text-zinc-600 dark:text-zinc-400 flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-zinc-800 dark:text-zinc-200 truncate font-medium">{type === 'class' ? formatClass(item.name, item.section) : item.user?.name || item.name}</p>
            <p className="text-xs text-zinc-500 truncate">{item.enrollmentNumber || item.email || ''}</p>
          </div>
        </button>
      ))}
    </div>
  );
};

const GlobalSearch = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  useEffect(() => {
    if (query.length < 2) return;
    let active = true;
    const debounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await API.get(`/search?q=${encodeURIComponent(query)}`);
        if (active) setResults(res.data.results || {});
      } catch {
        console.warn('Unable to load data in GlobalSearch');
      } finally { if (active) setLoading(false); }
    }, 300);
    return () => { active = false; clearTimeout(debounce); };
  }, [query]);

  const handleResultClick = (type) => {
    setIsOpen(false);
    setQuery('');
    const routes = {
      student: `/admin/students`,
      teacher: `/admin/teachers`,
      parent: `/admin/parents`,
      class: `/admin/classes`,
    };
    navigate(routes[type]);
  };

  const totalResults = (results.students?.length || 0) + (results.teachers?.length || 0) +
                       (results.parents?.length || 0) + (results.classes?.length || 0);

  return (
    <>
      <button
        aria-label="Search school records"
        onClick={() => { setIsOpen(true); setTimeout(() => inputRef.current?.focus(), 100); }}
        className="flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-white/[0.03] hover:bg-zinc-200 dark:hover:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.08] rounded-lg text-sm text-zinc-600 dark:text-zinc-400 transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden md:inline">Search...</span>
        <kbd className="hidden md:inline ml-1 text-[10px] bg-white dark:bg-white/[0.04] px-1.5 py-0.5 rounded border border-zinc-300 dark:border-white/[0.08] font-mono text-zinc-500">{/Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-24"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] rounded-2xl w-full max-w-xl max-h-[70vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-zinc-200 dark:border-white/[0.06]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setResults({}); setLoading(e.target.value.length >= 2); }}
                  placeholder="Search students, teachers, parents..."
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-transparent focus:outline-none text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600"
                  autoFocus
                />
                <button
                  aria-label="Close search"
                  onClick={() => setIsOpen(false)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-zinc-100 dark:hover:bg-white/[0.05] rounded text-zinc-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {query.length < 2 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-zinc-500">Type at least 2 characters</p>
                </div>
              ) : loading ? (
                <PendingRows compact/>
              ) : totalResults === 0 ? (
                <div className="py-12 text-center">
                  <EmptyArt><Search/></EmptyArt><p className="text-sm text-zinc-500">No results for “{query}”</p>
                </div>
              ) : (
                <>
                  <ResultGroup handleResultClick={handleResultClick} title="Students" items={results.students} type="student" icon={GraduationCap} />
                  <ResultGroup handleResultClick={handleResultClick} title="Teachers" items={results.teachers} type="teacher" icon={UserCog} />
                  <ResultGroup handleResultClick={handleResultClick} title="Parents" items={results.parents} type="parent" icon={Users} />
                  <ResultGroup handleResultClick={handleResultClick} title="Classes" items={results.classes} type="class" icon={School} />
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalSearch;
