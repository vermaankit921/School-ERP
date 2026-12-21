export default function Navbar({title,subtitle}) {
  return <header className="erp-heading">
    <h1>{title}</h1>
    {subtitle && <p>{subtitle}</p>}
  </header>;
}
