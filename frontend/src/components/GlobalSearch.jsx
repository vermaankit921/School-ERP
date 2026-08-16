import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { Search, X, GraduationCap, UserCog, Users, School } from 'lucide-react';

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
    if (query.length < 2) { setResults({}); return; }
    const debounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await API.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.data.results || {});
      } catch (e) {} finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleResultClick = (type, id) => {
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
      <button onClick={() => { setIsOpen(true); setTimeout(() => inputRef.current?.focus(), 100); }}
        className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-sm text-slate-600 dark:text-slate-400 transition-colors">
        <Search className="w-4 h-4" />
        <span className="hidden md:inline">Search...</span>
        <kbd className="hidden md:inline ml-1 text-xs bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 font-mono">⌘K</kbd>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-20"
          onClick={() => setIsOpen(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input ref={inputRef} type="text" value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search students, teachers, parents..."
                  className="w-full pl-12 pr-12 py-3 text-base bg-transparent focus:outline-none text-slate-900 dark:text-white"
                  autoFocus />
                <button onClick={() => setIsOpen(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {query.length < 2 ? (
                <div className="p-12 text-center">
                  <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">Type to search</p>
                </div>
              ) : loading ? (
                <div className="p-12 text-center text-sm text-slate-500">Searching...</div>
              ) : totalResults === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-sm text-slate-500">No results for "{query}"</p>
                </div>
              ) : (
                <div className="p-2">
                  {results.students?.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-semibold text-slate-500 px-3 py-2">STUDENTS</p>
                      {results.students.map(s => (
                        <button key={s._id} onClick={() => handleResultClick('student', s._id)}
                          className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-left">
                          <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                            <GraduationCap className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{s.user?.name}</p>
                            <p className="text-xs text-slate-500">{s.enrollmentNumber}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalSearch;