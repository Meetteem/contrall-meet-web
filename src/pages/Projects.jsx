import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { Building2, ArrowRight, Users, Receipt, Package } from "lucide-react";

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { selectedProject, updateSelectedProject } = useAuth();

  useEffect(() => {
    api.get("/projects")
      .then(res => setProjects(res.data.data || []))
      .catch(err => console.error("Failed to fetch projects", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (proj) => {
    updateSelectedProject(proj);
    navigate('/dashboard');
  };

  if (loading) return <div className="loading-state">Loading projects…</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} active site{projects.length !== 1 ? 's' : ''} · click any project to switch to it</p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state"><Building2 size={32} /><span>No projects found</span></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {projects.map((proj, i) => (
            <div key={proj.id} className="card card-hover animate-fade-in"
              style={{ cursor: "pointer", padding: "22px 24px", animationDelay: `${i * 0.06}s`, display: 'flex', flexDirection: 'column', gap: '16px' }}
              onClick={() => handleSelect(proj)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ width: '40px', height: '40px', background: 'var(--bg-overlay)', border: '1px solid var(--border-color)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} color="var(--text-secondary)" />
                </div>
                {selectedProject?.id === proj.id
                  ? <span className="badge badge-success">Active</span>
                  : <span className="badge badge-neutral">Switch →</span>
                }
              </div>
              <div>
                <h3 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px', letterSpacing: '-0.01em' }}>{proj.name}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>ID: {proj.id.split("-")[0]}</p>
                {proj.description && <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.5' }}>{proj.description}</p>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Click to select &amp; go to dashboard</span>
                <ArrowRight size={14} color="var(--text-tertiary)" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
