import React, { useEffect, useState } from "react";
import api from "../api";
import ImageViewer from "../components/ImageViewer";
import { useAuth } from "../context/AuthContext";
import { Package, Plus, X, Image, Clock, User } from "lucide-react";
import { formatDateTime } from "../utils/time";

const MATERIAL_CATEGORIES = [
  "Cement","Steel / TMT Bars","Sand","Aggregate / Crushed Stone",
  "Bricks","Blocks / AAC Blocks","Wood / Timber","Glass",
  "Paint","Tiles","Plumbing Pipes","Electrical Wire",
  "Plywood","Hardware / Fasteners","Binding Wire",
  "Waterproofing Material","Admixture / Chemicals",
  "Shuttering Material","Safety Equipment","Reinforcement Mesh",
  "PVC Pipes","Cable / Conduit","Other"
];

const UNITS = ["Bags","Kg","Tonnes","Cu.m","Sq.ft","Sq.m","Pieces","Feet","Metres","Litres","Sets","Bundles","Other"];

const EntryMeta = ({ entry }) => (
  <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'11px', color:'var(--text-tertiary)', flexWrap:'wrap', marginTop:'4px' }}>
    {entry.entered_by_name && <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><User size={10}/>{entry.entered_by_name}</span>}
    <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><Clock size={10}/>{formatDateTime(entry.created_at)}</span>
  </div>
);

const MaterialsPage = () => {
  const [materials, setMaterials]         = useState([]);
  const [loading, setLoading]             = useState(true);
  const [viewerOpen, setViewerOpen]       = useState(false);
  const [viewerImages, setViewerImages]   = useState([]);
  const [viewerIndex, setViewerIndex]     = useState(0);
  const [viewerMeta, setViewerMeta]       = useState(null);
  const [form, setForm]                   = useState({ category:"", custom_category:"", quantity:"", unit:"Bags", supplier_note:"" });
  const [billImages, setBillImages]       = useState([]);
  const [challanImages, setChallanImages] = useState([]);
  const [showForm, setShowForm]           = useState(false);
  const { selectedProject } = useAuth();
  const projectId = selectedProject?.id;

  const fetchMaterials = async () => {
    try { const res = await api.get(`/projects/${projectId}/materials`); setMaterials(res.data.data || []); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };
  useEffect(() => { if (projectId) fetchMaterials(); }, [projectId]);

  const handleChange = e => setForm({...form, [e.target.name]:e.target.value});
  const handleFileChange = (e, type) => {
    const previews = Array.from(e.target.files).map(file => ({ file, preview:URL.createObjectURL(file) }));
    if (type === "bill") setBillImages(p => [...p,...previews]); else setChallanImages(p => [...p,...previews]);
  };
  const uploadToS3 = async (file) => {
    try {
      const res = await api.post("/upload-url", { fileName:file.name, fileType:file.type });
      await fetch(res.data.uploadUrl, { method:"PUT", body:file, headers:{"Content-Type":file.type} });
      return res.data.fileUrl;
    } catch { return null; }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const catName  = form.category === 'Other' ? form.custom_category : form.category;
    const billUrls = await Promise.all(billImages.map(img => uploadToS3(img.file)));
    const chalUrls = await Promise.all(challanImages.map(img => uploadToS3(img.file)));
    await api.post(`/projects/${projectId}/materials`, {
      category:catName, quantity:parseFloat(form.quantity),
      unit:form.unit, supplier_note:form.supplier_note, tags:[],
      bill_photo_url:billUrls.filter(Boolean), challan_photo_url:chalUrls.filter(Boolean)
    });
    setForm({ category:"", custom_category:"", quantity:"", unit:"Bags", supplier_note:"" });
    setBillImages([]); setChallanImages([]); setShowForm(false); fetchMaterials();
  };

  if (!projectId) return <div className="loading-state">Select a project first</div>;
  if (loading)    return <div className="loading-state">Loading materials…</div>;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Materials</h1>
          <p className="page-subtitle">{materials.length} entr{materials.length !== 1 ? 'ies' : 'y'}</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={showForm ? "btn-secondary" : "btn-primary"}>
          {showForm ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Material</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-panel">
          <div className="grid-cols-2-1-1">
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field" style={{ appearance:'auto' }} required>
                <option value="" disabled>Select category…</option>
                {MATERIAL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Quantity</label>
              <input name="quantity" type="number" placeholder="0" value={form.quantity} onChange={handleChange} className="input-field" required min="0" step="any" />
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Unit</label>
              <select name="unit" value={form.unit} onChange={handleChange} className="input-field" style={{ appearance:'auto' }}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          {form.category === 'Other' && (
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Specify Category</label>
              <input name="custom_category" placeholder="Enter material name" value={form.custom_category} onChange={handleChange} className="input-field" required />
            </div>
          )}

          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">Supplier Note</label>
            <textarea name="supplier_note" placeholder="Supplier name, invoice no., etc." value={form.supplier_note} onChange={handleChange} className="input-field" style={{ resize:'vertical', minHeight:'72px' }} />
          </div>

          <div className="grid-cols-2" style={{ marginTop:'4px' }}>
            {[['bill','Bill Photos',billImages],['challan','Challan Photos',challanImages]].map(([type,label,imgs]) => (
              <div key={type}>
                <label className="form-label" style={{ display:'flex', alignItems:'center', gap:'5px', marginBottom:'6px' }}><Image size={12}/> {label}</label>
                <div className="file-input-wrapper"><input type="file" multiple accept="image/*" onChange={e => handleFileChange(e, type)} /></div>
                {imgs.length > 0 && <div style={{ display:'flex', gap:'8px', marginTop:'8px', flexWrap:'wrap' }}>{imgs.map((img,i) => <img key={i} src={img.preview} className="img-thumb" style={{ width:'52px',height:'52px' }} />)}</div>}
              </div>
            ))}
          </div>

          <div style={{ display:'flex', gap:'10px', paddingTop:'4px' }}>
            <button type="submit" className="btn-primary">Submit Entry</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
        {materials.length === 0
          ? <div className="empty-state"><Package size={32}/><span>No materials logged yet</span><span style={{ fontSize:'13px' }}>Add your first entry above</span></div>
          : materials.map((m,i) => (
            <div key={m.id} className="item-card animate-fade-in" style={{ animationDelay:`${i*0.04}s`, flexDirection:'column', alignItems:'flex-start', gap:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', width:'100%' }}>
                <div style={{ flex:1 }}>
                  <h3 style={{ fontWeight:'600', fontSize:'15px', marginBottom:'2px' }}>{m.category}</h3>
                  <p style={{ fontSize:'13px', color:'var(--text-secondary)' }}>{m.quantity} {m.unit}</p>
                  {m.supplier_note && <p style={{ fontSize:'12px', color:'var(--text-tertiary)', marginTop:'2px' }}>{m.supplier_note}</p>}
                  <EntryMeta entry={m} />
                </div>
              </div>
              {(m.bill_photo_url?.length > 0 || m.challan_photo_url?.length > 0) && (
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', paddingTop:'6px', borderTop:'1px solid var(--border-color)', width:'100%' }}>
                  {m.bill_photo_url?.map((url,i) => <img key={`b${i}`} src={url} className="img-thumb" onClick={() => { setViewerImages(m.bill_photo_url); setViewerIndex(i); setViewerMeta({ name:m.entered_by_name||"User", created_at:m.created_at }); setViewerOpen(true); }} />)}
                  {m.challan_photo_url?.map((url,i) => <img key={`c${i}`} src={url} className="img-thumb" onClick={() => { setViewerImages(m.challan_photo_url); setViewerIndex(i); setViewerMeta({ name:m.entered_by_name||"User", created_at:m.created_at }); setViewerOpen(true); }} />)}
                </div>
              )}
            </div>
          ))
        }
      </div>
      {viewerOpen && <ImageViewer images={viewerImages} currentIndex={viewerIndex} onClose={() => setViewerOpen(false)} meta={viewerMeta} />}
    </div>
  );
};

export default MaterialsPage;
