import React, { useEffect, useState } from 'react';
import { Building2, Users, Receipt, Package, FileText, Plus, ArrowRight, Clock } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatDate } from '../utils/time';
import { useNavigate } from 'react-router-dom';

// Clickable stat card with bigger icon
const StatCard = ({ title, value, icon: Icon, route, index }) => {
  const navigate = useNavigate();
  return (
    <div className="stat-card animate-fade-in"
      style={{ animationDelay: `${index * 0.07}s`, cursor: route ? 'pointer' : 'default' }}
      onClick={() => route && navigate(route)}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <p style={{ color:'var(--text-secondary)', fontSize:'11px', fontWeight:'600', marginBottom:'10px', textTransform:'uppercase', letterSpacing:'0.07em' }}>{title}</p>
          <h3 className="stat-value" style={{ fontSize:'32px', fontWeight:'700', color:'var(--text-primary)', letterSpacing:'-0.03em', lineHeight:1 }}>{value}</h3>
        </div>
        <div className="stat-icon" style={{ backgroundColor:'var(--bg-overlay)', color:'var(--text-primary)', width:'48px', height:'48px', borderRadius:'12px' }}>
          <Icon size={26} />
        </div>
      </div>
      {route && <div style={{ marginTop:'12px', fontSize:'11px', color:'var(--text-tertiary)', display:'flex', alignItems:'center', gap:'3px' }}>View all <ArrowRight size={10} /></div>}
    </div>
  );
};

const NewProjectModal = ({ onClose, onCreated }) => {
  const [name, setName]               = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/projects', { name, description });
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, backgroundColor:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background:'var(--bg-surface)', borderRadius:'16px', padding:'28px', maxWidth:'440px', width:'100%', border:'1px solid var(--border-color)', boxShadow:'var(--shadow-lg)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h3 style={{ fontWeight:'700', fontSize:'17px', letterSpacing:'-0.01em' }}>New Project</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-tertiary)', fontSize:'22px', lineHeight:1 }}>×</button>
        </div>
        {error && <div className="alert-error" style={{ marginBottom:'16px' }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">Project Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Skyline Residency Phase 2" className="input-field" required />
          </div>
          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description…" className="input-field" style={{ resize:'vertical', minHeight:'80px' }} />
          </div>
          <div style={{ display:'flex', gap:'10px', marginTop:'4px' }}>
            <button type="submit" className="btn-primary" style={{ flex:1, height:'42px' }} disabled={loading}>{loading ? 'Creating…' : 'Create Project'}</button>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ height:'42px', padding:'0 20px' }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { selectedProject, updateSelectedProject, refreshProjects } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats]               = useState({ projectsCount:0, expensesCount:0, materialsCount:0, teamCount:0, totalExpenseAmount:0 });
  const [allProjects, setAllProjects]   = useState([]);
  const [recentExpenses, setRecentExpenses]   = useState([]);
  const [recentMaterials, setRecentMaterials] = useState([]);
  const [recentReports, setRecentReports]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      const list = res.data.data || [];
      setAllProjects(list);
      const pid = selectedProject?.id || list[0]?.id;
      if (!pid) { setLoading(false); return; }

      const [expR, matR, dprR, teamR] = await Promise.allSettled([
        api.get(`/projects/${pid}/expenses`),
        api.get(`/projects/${pid}/materials`),
        api.get(`/projects/${pid}/progress`),
        api.get(`/projects/${pid}/members`),
      ]);
      const expenses  = expR.status  === 'fulfilled' ? (expR.value.data.data  || []) : [];
      const materials = matR.status  === 'fulfilled' ? (matR.value.data.data  || []) : [];
      const reports   = dprR.status  === 'fulfilled' ? (dprR.value.data.data  || []) : [];
      const team      = teamR.status === 'fulfilled' ? (teamR.value.data.data || []) : [];
      const totalAmt  = expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);

      setStats({ projectsCount:list.length, expensesCount:expenses.length, materialsCount:materials.length, teamCount:team.length, totalExpenseAmount:totalAmt });
      setRecentExpenses(expenses.slice(0, 5));
      setRecentMaterials(materials.slice(0, 4));
      setRecentReports(reports.slice(0, 3));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [selectedProject?.id]);

  const handleProjectCreated = async () => {
    await refreshProjects(); // updates Layout dropdown immediately
    fetchData();
  };

  if (loading) return <div className="loading-state">Loading dashboard…</div>;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>
      {showNewProject && <NewProjectModal onClose={() => setShowNewProject(false)} onCreated={handleProjectCreated} />}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'26px', fontWeight:'700', letterSpacing:'-0.02em', marginBottom:'4px' }}>Dashboard</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'13px' }}>
            {selectedProject ? `Showing — ${selectedProject.name}` : 'Overview of all your sites.'}
          </p>
        </div>
        <button className="btn-primary" style={{ gap:'7px', flexShrink:0 }} onClick={() => setShowNewProject(true)}>
          <Plus size={15} /> New Project
        </button>
      </div>

      {/* Stats — clickable, bigger icons */}
      <div className="stat-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'14px' }}>
        <StatCard title="Total Sites"   value={stats.projectsCount.toString()}  icon={Building2} route="/projects"  index={0} />
        <StatCard title="Expenses"      value={stats.expensesCount.toString()}   icon={Receipt}   route="/expenses"  index={1} />
        <StatCard title="Materials"     value={stats.materialsCount.toString()}  icon={Package}   route="/materials" index={2} />
        <StatCard title="Team Members"  value={stats.teamCount.toString()}       icon={Users}     route="/team"      index={3} />
      </div>

      {/* Total expense callout */}
      {stats.totalExpenseAmount > 0 && (
        <div style={{ padding:'16px 22px', borderRadius:'var(--radius-lg)', background:'var(--bg-surface)', border:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'8px' }}>
          <div>
            <div style={{ fontSize:'11px', color:'var(--text-tertiary)', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'3px' }}>Total Expenses — {selectedProject?.name}</div>
            <div style={{ fontSize:'26px', fontWeight:'700', letterSpacing:'-0.02em', color:'var(--text-primary)' }}>
              ₹ {stats.totalExpenseAmount.toLocaleString('en-IN', { minimumFractionDigits:0 })}
            </div>
          </div>
          <button className="btn-secondary" style={{ fontSize:'13px', gap:'6px' }} onClick={() => navigate('/expenses')}>View All <ArrowRight size={13} /></button>
        </div>
      )}

      {/* Row 1: Projects + Expenses */}
      <div className="dashboard-bottom-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
        <div className="card" style={{ padding:'0', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'700' }}>All Projects</h3>
            <span className="badge badge-neutral">{allProjects.length}</span>
          </div>
          {allProjects.length === 0
            ? <div className="empty-state" style={{ padding:'32px 20px' }}>No projects</div>
            : allProjects.map((proj, i) => (
              <div key={proj.id} onClick={() => { updateSelectedProject(proj); navigate('/dashboard'); }}
                style={{ padding:'12px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom: i < allProjects.length - 1 ? '1px solid var(--border-color)' : 'none', cursor:'pointer', transition:'background-color 0.12s', background: selectedProject?.id === proj.id ? 'var(--bg-overlay)' : 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-overlay)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = selectedProject?.id === proj.id ? 'var(--bg-overlay)' : 'transparent'}
              >
                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                  <div style={{ width:'30px', height:'30px', borderRadius:'7px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Building2 size={14} color="var(--text-secondary)" />
                  </div>
                  <div>
                    <div style={{ fontWeight:'600', fontSize:'13px' }}>{proj.name}</div>
                    <div style={{ fontSize:'10px', color:'var(--text-tertiary)', fontFamily:'monospace' }}>#{proj.id.split('-')[0]}</div>
                  </div>
                </div>
                {selectedProject?.id === proj.id ? <span className="badge badge-success">Selected</span> : <span className="badge badge-neutral">Switch</span>}
              </div>
            ))
          }
        </div>

        <div className="card" style={{ padding:'0', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'700' }}>Recent Expenses</h3>
            <button onClick={() => navigate('/expenses')} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'12px', color:'var(--text-tertiary)', fontFamily:'var(--font-body)', display:'flex', alignItems:'center', gap:'3px' }}
              onMouseEnter={e => e.currentTarget.style.color='var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
            >View all <ArrowRight size={11} /></button>
          </div>
          {recentExpenses.length === 0
            ? <div className="empty-state" style={{ padding:'32px 20px' }}><Receipt size={22} /><span>No expenses</span></div>
            : recentExpenses.map((exp, i) => (
              <div key={exp.id} style={{ padding:'11px 20px', borderBottom: i < recentExpenses.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontWeight:'600', fontSize:'13px', marginBottom:'2px' }}>{exp.category}</div>
                    <div style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'var(--text-tertiary)' }}>
                      {exp.entered_by_name && <><span>{exp.entered_by_name}</span><span>·</span></>}
                      <Clock size={10} /><span>{formatDateTime(exp.created_at)}</span>
                    </div>
                  </div>
                  <span style={{ fontWeight:'700', fontSize:'14px', color:'var(--text-primary)', whiteSpace:'nowrap', marginLeft:'10px' }}>₹{parseFloat(exp.amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Row 2: Materials + Reports */}
      <div className="dashboard-bottom-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
        <div className="card" style={{ padding:'0', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'700' }}>Recent Materials</h3>
            <button onClick={() => navigate('/materials')} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'12px', color:'var(--text-tertiary)', fontFamily:'var(--font-body)', display:'flex', alignItems:'center', gap:'3px' }}
              onMouseEnter={e => e.currentTarget.style.color='var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
            >View all <ArrowRight size={11} /></button>
          </div>
          {recentMaterials.length === 0
            ? <div className="empty-state" style={{ padding:'32px 20px' }}><Package size={22} /><span>No materials</span></div>
            : recentMaterials.map((m, i) => (
              <div key={m.id} style={{ padding:'11px 20px', borderBottom: i < recentMaterials.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div>
                    <div style={{ fontWeight:'600', fontSize:'13px', marginBottom:'2px' }}>{m.category}</div>
                    <div style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'var(--text-tertiary)' }}>
                      {m.entered_by_name && <><span>{m.entered_by_name}</span><span>·</span></>}
                      <Clock size={10} /><span>{formatDateTime(m.created_at)}</span>
                    </div>
                  </div>
                  <span style={{ fontWeight:'600', fontSize:'13px', color:'var(--text-secondary)', whiteSpace:'nowrap', marginLeft:'10px' }}>{m.quantity} {m.unit}</span>
                </div>
              </div>
            ))
          }
        </div>

        <div className="card" style={{ padding:'0', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'700' }}>Daily Reports</h3>
            <button onClick={() => navigate('/dpr')} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'12px', color:'var(--text-tertiary)', fontFamily:'var(--font-body)', display:'flex', alignItems:'center', gap:'3px' }}
              onMouseEnter={e => e.currentTarget.style.color='var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
            >View all <ArrowRight size={11} /></button>
          </div>
          {recentReports.length === 0
            ? <div className="empty-state" style={{ padding:'32px 20px' }}><FileText size={22} /><span>No reports</span></div>
            : recentReports.map((r, i) => (
              <div key={r.id} style={{ padding:'13px 20px', borderBottom: i < recentReports.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ fontWeight:'600', fontSize:'13px', marginBottom:'3px' }}>{formatDate(r.report_date)}</div>
                <p style={{ fontSize:'12px', color:'var(--text-secondary)', lineHeight:'1.5', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{r.description}</p>
                <div style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'var(--text-tertiary)', marginTop:'5px' }}>
                  {r.entered_by_name && <><span>{r.entered_by_name}</span><span>·</span></>}
                  <Clock size={10} /><span>{formatDateTime(r.created_at)}</span>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
