import React, { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { Users, Plus, X, Trash2, Phone, AlertCircle } from "lucide-react";

const roles = ["Site Supervisor", "Project Manager", "Accountant", "Owner"];

const roleColors = {
  "Owner":           { bg:'var(--bg-overlay)',          color:'var(--text-primary)', border:'var(--border-color)' },
  "Project Manager": { bg:'rgba(26,107,64,0.1)',        color:'var(--success)',      border:'transparent' },
  "Accountant":      { bg:'rgba(149,89,0,0.1)',         color:'var(--warning)',      border:'transparent' },
  "Site Supervisor": { bg:'rgba(100,100,200,0.1)',      color:'#5b5bc8',            border:'transparent' },
};

const TeamPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({ phone_number:"", role_name:"Site Supervisor" });
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError]   = useState('');
  const { selectedProject } = useAuth();
  const projectId = selectedProject?.id;

  const fetchMembers = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/members`);
      setMembers(res.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (projectId) fetchMembers(); }, [projectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setFormError('');
    try {
      await api.post(`/projects/${projectId}/members`, {
        phone_number: form.phone_number.trim(),
        role: form.role_name,
      });
      setForm({ phone_number:"", role_name:"Site Supervisor" });
      setShowForm(false);
      fetchMembers();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to add member. Ensure the user is registered in the app.';
      setFormError(msg);
    } finally { setSubmitting(false); }
  };

  const changeRole = async (userId, newRole) => {
    try { await api.put(`/projects/${projectId}/members/${userId}`, { role:newRole }); fetchMembers(); }
    catch (err) { console.error(err); }
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member from the project?')) return;
    try { await api.delete(`/projects/${projectId}/members/${userId}`); fetchMembers(); }
    catch (err) { console.error(err); }
  };

  if (!projectId) return <div className="loading-state">Select a project first</div>;
  if (loading)    return <div className="loading-state">Loading team…</div>;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team</h1>
          <p className="page-subtitle">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setFormError(''); }} className={showForm ? "btn-secondary" : "btn-primary"}>
          {showForm ? <><X size={15} /> Cancel</> : <><Plus size={15} /> Add Member</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-panel">
          {formError && (
            <div style={{ display:'flex', alignItems:'flex-start', gap:'8px', padding:'12px 14px', background:'var(--danger-bg)', border:'1px solid rgba(181,39,39,0.2)', borderRadius:'var(--radius-md)', color:'var(--danger)', fontSize:'13px' }}>
              <AlertCircle size={15} style={{ flexShrink:0, marginTop:'1px' }} />
              <span>{formError}</span>
            </div>
          )}
          <div className="grid-cols-2">
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label"><span style={{ display:'flex', alignItems:'center', gap:'5px' }}><Phone size={11} /> Phone Number</span></label>
              <input name="phone_number" placeholder="+91 9876543210" value={form.phone_number}
                onChange={e => setForm({...form, phone_number:e.target.value})}
                className="input-field" required />
              <span style={{ fontSize:'11px', color:'var(--text-tertiary)', marginTop:'4px' }}>User must already be registered in the ContrAll app</span>
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Role</label>
              <select value={form.role_name} onChange={e => setForm({...form, role_name:e.target.value})}
                className="input-field" style={{ appearance:'auto' }}>
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:'flex', gap:'10px', paddingTop:'4px' }}>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Adding…' : 'Add Member'}</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setFormError(''); }}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
        {members.length === 0
          ? <div className="empty-state"><Users size={32} /><span>No team members yet</span></div>
          : members.map((m, i) => {
              const rc = roleColors[m.role || m.role_name] || roleColors["Owner"];
              const initials = m.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || '?';
              return (
                <div key={m.user_id} className="item-card animate-fade-in" style={{ animationDelay:`${i * 0.05}s` }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
                    <div style={{ width:'42px', height:'42px', borderRadius:'50%', background:'var(--bg-overlay)', border:'1.5px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'700', fontSize:'13px', color:'var(--text-primary)', flexShrink:0 }}>{initials}</div>
                    <div>
                      <div style={{ fontWeight:'600', fontSize:'15px' }}>{m.name || 'Unknown'}</div>
                      <div style={{ fontSize:'12px', color:'var(--text-tertiary)' }}>{m.phone_number}</div>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <select value={m.role || m.role_name} onChange={e => changeRole(m.user_id, e.target.value)}
                      style={{ padding:'5px 10px', borderRadius:'6px', border:`1px solid ${rc.border === 'transparent' ? 'transparent' : rc.border}`, background:rc.bg, color:rc.color, fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'var(--font-body)', appearance:'auto' }}>
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button onClick={() => removeMember(m.user_id)} className="btn-danger" style={{ padding:'6px 10px' }}><Trash2 size={13} /></button>
                  </div>
                </div>
              );
            })
        }
      </div>
    </div>
  );
};

export default TeamPage;
