import React, { useEffect, useState } from "react";
import api from "../api";
import ImageViewer from "../components/ImageViewer";
import { useAuth } from "../context/AuthContext";
import { FileText, Plus, X, Calendar, Image, Clock, User } from "lucide-react";
import { formatDateTime, formatDateLong } from "../utils/time";

const EntryMeta = ({ entry }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px', color: 'var(--text-tertiary)', flexWrap: 'wrap', marginTop: '6px' }}>
    {entry.entered_by_name && <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><User size={10} />{entry.entered_by_name}</span>}
    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={10} />Logged: {formatDateTime(entry.created_at)}</span>
  </div>
);

const DPRPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ report_date: "", description: "" });
  const [images, setImages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerMeta, setViewerMeta] = useState(null);
  const { selectedProject } = useAuth();
  const projectId = selectedProject?.id;

  const fetchReports = async () => {
    try { const res = await api.get(`/projects/${projectId}/progress`); setReports(res.data.data || []); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };
  useEffect(() => { if (projectId) fetchReports(); }, [projectId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFileChange = (e) => {
    const previews = Array.from(e.target.files).map(file => ({ file, preview: URL.createObjectURL(file) }));
    setImages(p => [...p, ...previews]);
  };
  const uploadToS3 = async (file) => {
    try {
      const res = await api.post("/upload-url", { fileName: file.name, fileType: file.type });
      await fetch(res.data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      return res.data.fileUrl;
    } catch { return null; }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const imageUrls = await Promise.all(images.map(img => uploadToS3(img.file)));
    await api.post(`/projects/${projectId}/progress`, { ...form, site_photo_url: imageUrls.filter(Boolean) });
    setForm({ report_date: "", description: "" }); setImages([]); setShowForm(false); fetchReports();
  };

  if (!projectId) return <div className="loading-state">Select a project first</div>;
  if (loading) return <div className="loading-state">Loading reports…</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Reports</h1>
          <p className="page-subtitle">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={showForm ? "btn-secondary" : "btn-primary"}>
          {showForm ? <><X size={15} /> Cancel</> : <><Plus size={15} /> Add Report</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-panel">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label"><span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={11} /> Report Date</span></label>
            <input type="date" name="report_date" value={form.report_date} onChange={handleChange} className="input-field" required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Progress Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe today's work and progress…" className="input-field" style={{ resize: 'vertical', minHeight: '100px' }} required />
          </div>
          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}><Image size={12} /> Site Photos</label>
            <div className="file-input-wrapper"><input type="file" multiple onChange={handleFileChange} /></div>
            {images.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                {images.map((img, i) => <img key={i} src={img.preview} className="img-thumb" style={{ width: '64px', height: '64px' }} onClick={() => { setViewerImages(images.map(f => f.preview)); setViewerIndex(i); setViewerMeta({ name: "Preview", created_at: new Date() }); setViewerOpen(true); }} />)}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
            <button type="submit" className="btn-primary">Submit Report</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {reports.length === 0 ? (
          <div className="empty-state"><FileText size={32} /><span>No daily reports yet</span></div>
        ) : reports.map((r, i) => (
          <div key={r.id} className="item-card animate-fade-in" style={{ animationDelay: `${i * 0.04}s`, flexDirection: 'column', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Calendar size={13} color="var(--text-tertiary)" />
                <h3 style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-primary)', letterSpacing: '0.01em' }}>
                  {formatDateLong(r.report_date)}
                </h3>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6' }}>{r.description}</p>
              <EntryMeta entry={r} />
            </div>
            {r.site_photo_url?.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--border-color)', width: '100%' }}>
                {r.site_photo_url.map((url, idx) => <img key={idx} src={url} className="img-thumb" onClick={() => { setViewerImages(r.site_photo_url); setViewerIndex(idx); setViewerMeta({ name: r.entered_by_name || "User", created_at: r.created_at }); setViewerOpen(true); }} />)}
              </div>
            )}
          </div>
        ))}
      </div>
      {viewerOpen && <ImageViewer images={viewerImages} currentIndex={viewerIndex} onClose={() => setViewerOpen(false)} meta={viewerMeta} />}
    </div>
  );
};

export default DPRPage;
