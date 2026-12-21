import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, School, Sun } from 'lucide-react';
import LoginGrid from './LoginGrid';
import './login-screen.css';
import './admission.css';

export default function AdmissionLayout({ children, title, description, progress, tracking = false }) {
  const [light, setLight] = useState(() => localStorage.getItem('login-theme') !== 'dark');
  function toggleTheme() {
    localStorage.setItem('login-theme', light ? 'dark' : 'light');
    setLight(!light);
  }
  return (
    <div className="school-login admissions" data-light={light}>
      <LoginGrid light={light}/>
      <header>
        <div className="sl-brand"><span><School size={24}/></span>SchoolERP</div>
        <Link to="/login"><ArrowLeft size={16}/>Back to login</Link>
        <button type="button" aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={toggleTheme}>
          {light ? <Moon size={19}/> : <Sun size={19}/>}
        </button>
      </header>
      <main>
        <div className="adm-intro">
          <h1>{title}</h1>
          <p>{description}</p>
          {progress}
          <Link to={tracking ? '/admission' : '/check-admission-status'} target={tracking ? undefined : '_blank'} rel="noopener">
            {tracking ? 'Start a new application' : 'Track application'} <span aria-hidden="true">{tracking ? '→' : '↗'}</span>
          </Link>
        </div>
        <section className="adm-card">{children}</section>
      </main>
    </div>
  );
}
