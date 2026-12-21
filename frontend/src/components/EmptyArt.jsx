import { useAuth } from '../context/AuthContext';

export default function EmptyArt({children}) {
  const {user} = useAuth();
  if (!['admin','superadmin'].includes(user?.role)) return <p className="text-5xl mb-4">{children}</p>;
  return <span className="erp-art" aria-hidden="true">
    <svg width="114" height="74" viewBox="0 0 114 74" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="57" cy="66" rx="43" ry="4" fill="var(--low)" stroke="none"/>
      <path d="M17 29h-7m4-4v8m82 12h8m-4-4v8M24 54l-5 4M89 21l5-6"/>
      <rect x="29" y="14" width="41" height="49" rx="7" transform="rotate(-12 49 38)" fill="var(--low)"/>
      <rect x="39" y="10" width="41" height="53" rx="7" transform="rotate(10 60 37)" fill="var(--mint)"/>
      <rect x="35" y="15" width="44" height="51" rx="7" fill="var(--panel)"/>
      <path d="M46 54h22m-16 5h10"/>
    </svg>
    {children}
  </span>;
}
