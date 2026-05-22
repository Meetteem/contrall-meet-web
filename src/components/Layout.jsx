import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Building2, LayoutDashboard, Package, Settings,
  Receipt, FileText, Users, MessageSquare, LogOut,
  Sun, Moon, Menu, X
} from 'lucide-react';

const SidebarItem = ({ to, icon: Icon, label, onClick }) => (
  <NavLink to={to} onClick={onClick}
    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
    style={({ isActive }) => ({
      borderLeft: isActive ? '2px solid rgba(255,255,255,0.45)' : '2px solid transparent',
      marginLeft: '8px', marginRight: '8px',
      borderRadius: '0 8px 8px 0', paddingLeft: '14px'
    })}
  >
    <Icon size={17} /><span>{label}</span>
  </NavLink>
);

const Layout = () => {
  const { user, isAuthenticated, logout, projects, selectedProject, updateSelectedProject, refreshProjects } = useAuth();
  const location = useLocation();
  const [darkMode, setDarkMode]     = useState(() => localStorage.getItem('contrall-theme') === 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile]     = useState(window.innerWidth < 768);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('contrall-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('contrall-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const h = () => { const m = window.innerWidth < 768; setIsMobile(m); if (!m) setSidebarOpen(false); };
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  useEffect(() => { if (isMobile) setSidebarOpen(false); }, [location.pathname]);

  // Refresh projects list when Layout mounts (picks up newly created projects)
  useEffect(() => { refreshProjects(); }, []);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'OW';

  const pageTitles = {
    '/dashboard': 'Dashboard', '/projects': 'Projects',
    '/materials': 'Materials', '/machinery': 'Machinery',
    '/expenses': 'Expenses',   '/dpr': 'Daily Reports',
    '/team': 'Team',           '/chat': 'Project Chat',
  };
  const pageTitle = pageTitles[location.pathname] || 'ContrAll';

  const sidebarContent = (
    <aside style={{ width:'240px', minWidth:'240px', backgroundColor:'var(--sidebar-bg)', borderRight:'1px solid var(--sidebar-border)', display:'flex', flexDirection:'column', height:'100%', overflowY:'auto' }}>
      <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid var(--sidebar-border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'32px', height:'32px', background:'rgba(255,255,255,0.1)', borderRadius:'8px', border:'1px solid rgba(255,255,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Building2 size={17} color="white" />
          </div>
          <div>
            <div style={{ fontSize:'15px', fontWeight:'700', color:'white', letterSpacing:'-0.01em' }}>ContrAll</div>
            <div style={{ fontSize:'10px', color:'var(--sidebar-text-muted)', letterSpacing:'0.08em', textTransform:'uppercase' }}>Owner Portal</div>
          </div>
        </div>
        {isMobile && <button onClick={() => setSidebarOpen(false)} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.4)', cursor:'pointer' }}><X size={18} /></button>}
      </div>

      <nav style={{ flex:1, paddingTop:'14px', paddingBottom:'8px' }}>
        <div className="section-label">Main</div>
        <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <SidebarItem to="/projects"  icon={Building2}       label="Projects" />
        <div className="section-label" style={{ marginTop:'18px' }}>Operations</div>
        <SidebarItem to="/materials" icon={Package}         label="Materials" />
        <SidebarItem to="/machinery" icon={Settings}        label="Machinery" />
        <SidebarItem to="/expenses"  icon={Receipt}         label="Expenses" />
        <SidebarItem to="/dpr"       icon={FileText}        label="Daily Reports" />
        <div className="section-label" style={{ marginTop:'18px' }}>People & Comms</div>
        <SidebarItem to="/team"      icon={Users}           label="Team" />
        <SidebarItem to="/chat"      icon={MessageSquare}   label="Project Chat" />
      </nav>

      <div style={{ padding:'12px 14px', borderTop:'1px solid var(--sidebar-border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px 12px', borderRadius:'10px', marginBottom:'8px', background:'rgba(255,255,255,0.04)' }}>
          <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'rgba(255,255,255,0.14)', border:'1px solid rgba(255,255,255,0.15)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'700', fontSize:'11px', flexShrink:0 }}>{initials}</div>
          <div style={{ minWidth:0 }}>
            <div style={{ fontWeight:'600', fontSize:'13px', color:'white', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name || 'Owner'}</div>
            <div style={{ fontSize:'10px', color:'var(--sidebar-text-muted)' }}>Project Owner</div>
          </div>
        </div>
        <button onClick={logout} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px', padding:'9px', color:'rgba(255,100,100,0.8)', backgroundColor:'rgba(255,80,80,0.08)', border:'1px solid rgba(255,80,80,0.1)', borderRadius:'8px', fontWeight:'600', fontSize:'13px', cursor:'pointer', fontFamily:'var(--font-body)', transition:'all 0.15s ease' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor='rgba(255,80,80,0.16)'; e.currentTarget.style.color='rgb(255,100,100)'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor='rgba(255,80,80,0.08)'; e.currentTarget.style.color='rgba(255,100,100,0.8)'; }}
        ><LogOut size={15} /> Sign Out</button>
      </div>
    </aside>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh', backgroundColor:'var(--bg-main)', fontFamily:'var(--font-body)' }}>
      {!isMobile && <div style={{ position:'sticky', top:0, height:'100vh', flexShrink:0 }}>{sidebarContent}</div>}
      {isMobile && sidebarOpen && (
        <>
          <div onClick={() => setSidebarOpen(false)} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.6)', zIndex:199, backdropFilter:'blur(2px)' }} />
          <div style={{ position:'fixed', top:0, left:0, bottom:0, width:'260px', zIndex:200, animation:'slideInLeft 0.22s ease' }}>{sidebarContent}</div>
        </>
      )}

      <main style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        <header style={{ height:'60px', backgroundColor:'var(--bg-surface)', borderBottom:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 20px', boxShadow:'var(--shadow-xs)', zIndex:10, position:'sticky', top:0, gap:'12px', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px', minWidth:0 }}>
            {isMobile && (
              <button onClick={() => setSidebarOpen(true)} style={{ width:'36px', height:'36px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text-primary)', flexShrink:0 }}>
                <Menu size={18} />
              </button>
            )}
            <h2 style={{ fontSize:'15px', fontWeight:'600', color:'var(--text-primary)', letterSpacing:'-0.01em', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{pageTitle}</h2>
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'10px', flexShrink:0 }}>
            {projects.length > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                {!isMobile && <span style={{ fontSize:'11px', fontWeight:'600', color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap' }}>Project</span>}
                <select value={selectedProject?.id || ''} onChange={e => { const p = projects.find(x => x.id === e.target.value); if (p) updateSelectedProject(p); }}
                  className="styled-select" style={{ minWidth: isMobile ? '120px' : '180px', maxWidth: isMobile ? '160px' : '220px' }}>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}
            {!isMobile && <div style={{ width:'1px', height:'22px', background:'var(--border-color)' }} />}
            <button className="theme-toggle" onClick={() => setDarkMode(d => !d)} title={darkMode ? 'Light Mode' : 'Dark Mode'}>
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <div style={{ flex:1, overflowY:'auto', padding: isMobile ? '16px' : '28px 32px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
