import { NavLink } from 'react-router-dom';
import { BookOpen, Cpu, BarChart2, FlaskConical } from 'lucide-react';

const links = [
  { to: '/theory', label: 'Theory', Icon: BookOpen },
  { to: '/apparatus', label: 'Apparatus', Icon: Cpu },
  { to: '/simulation', label: 'Simulation', Icon: FlaskConical },
  { to: '/results', label: 'Results', Icon: BarChart2 },
];

export default function NavBar() {
  return (
    <nav className="nav" role="navigation" aria-label="Main navigation">
      <div className="nav-inner">
        <div className="nav-brand">
          <span className="nav-brand-badge">Exp 8</span>
          <span>Bernoulli's Theorem Virtual Lab</span>
        </div>
        <ul className="nav-links">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={14} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
