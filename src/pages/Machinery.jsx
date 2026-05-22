import React, { useEffect, useState } from "react";
import api from "../api";
import ImageViewer from "../components/ImageViewer";
import { useAuth } from "../context/AuthContext";
import { Settings, Plus, X, Image, Clock, User } from "lucide-react";
import { formatDateTime } from "../utils/time";

const MACHINE_TYPES = [
  "Excavator","JCB / Backhoe","Crane","Concrete Mixer","Generator",
  "Bulldozer","Tipper Truck","Water Tanker","Compactor / Roller",
  "Boom Lift","Forklift","Piling Machine","Welding Machine",
  "Drill Machine","Pump","Transit Mixer","Tower Crane",
  "Grader","Scraper","Other"
];

const UNITS = ["Hours","Days","Trips","Litres (fuel)","Runs","Shifts","Other"];

const EntryMeta = ({ entry }) => (
  <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'11px', color:'var(--text-tertiary)', flexWrap:'wrap', marginTop:'4px' }}>
    {entry.entered_by_name && <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><User size={10} />{entry.entered_by_name}</span>}
    <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><Clock size={10} />{formatDateTime(entry.created_at)}</span>
  </div>
);

const MachineryPage = () => {
  const [machinery, setMachinery]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [form, setForm]                 = useState({ machine_type:"", custom_machine:"", quantity:"", unit:"Hours", operator_note:"" });
  const [fuelImages, setFuelImages]     = useState([]);
  const [challanImages, setChallanImages] = useState([]);
  const [showForm, setShowForm]         = useState(false);
  const [viewerOpen, setViewerOpen]     = useState(false);
  const [viewerImages, setViewerImages] = useState([]);
  const [viewerIndex, setViewerIndex]   = useState(0);
  const [viewerMeta, setViewerMeta]     = useState(null);
  const { selectedProject } = useAuth();
  const projectId = selectedProject?.id;

  const fetchMachinery = async () => {
    try { const res = await api.get(`/projects/${projectId}/machinery`); setMachinery(res.data.data || []); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };
  useEffect(() => { if (projectId) fetchMachinery(); }, [projectId]);

  const handleChange = e => setForm({...form, [e.target.name]: e.target.value});
  const handleFileChange = (e, type) => {
    const previews = Array.from(e.target.files).map(file => ({ file, preview:URL.createObjectURL(file) }));
    if (type === "fuel") setFuelImages(p => [...p, ...previews]); else setChallanImages(p => [...p, ...previews]);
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
    const machineName = form.machine_type === 'Other' ? form.custom_machine : form.machine_type;
    const fuelUrls    = await Promise.all(fuelImages.map(img => uploadToS3(img.file)));
    const challanUrls = await Promise.all(challanImages.map(img => uploadToS3(img.file)));
    await api.post(`/projects/${projectId}/machinery`, {
      machine_type: machineName, quantity:parseFloat(form.quantity),
      unit:form.unit, operator_note:form.operator_note, tags:[],
      fuel_receipt_url:fuelUrls.filter(Boolean), challan_photo_url:challanUrls.filter(Boolean)
    });
    setForm({ machine_type:"", custom_machine:"", quantity:"", unit:"Hours", operator_note:"" });
    setFuelImages([]); setChallanImages([]); setShowForm(false); fetchMachinery();
  };

  if (!projectId) return <div className="loading-state">Select a project first</div>;
  if (loading)    return <div className="loading-state">Loading machinery…</div>;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Machinery</h1>
          <p className="page-subtitle">{machinery.length} entr{machinery.length !== 1 ? 'ies' : 'y'}</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={showForm ? "btn-secondary" : "btn-primary"}>
          {showForm ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Machinery</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-panel">
          <div className="grid-cols-2-1-1">
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Machine Type</label>
              <select name="machine_type" value={form.machine_type} onChange={handleChange} className="input-field" style={{ appearance:'auto' }} required>
                <option value="" disabled>Select machine type…</option>
                {MACHINE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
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

          {form.machine_type === 'Other' && (
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Specify Machine Name</label>
              <input name="custom_machine" placeholder="Enter machine name" value={form.custom_machine} onChange={handleChange} className="input-field" required />
            </div>
          )}

          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">Operator Note</label>
            <textarea name="operator_note" placeholder="Optional note…" value={form.operator_note} onChange={handleChange} className="input-field" style={{ resize:'vertical', minHeight:'72px' }} />
          </div>

          <div className="grid-cols-2" style={{ marginTop:'4px' }}>
            {[['fuel','Fuel Receipts',fuelImages],['challan','Challan Photos',challanImages]].map(([type,label,imgs]) => (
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
        {machinery.length === 0
          ? <div className="empty-state"><Settings size={32}/><span>No machinery entries yet</span></div>
          : machinery.map((m,i) => (
            <div key={m.id} className="item-card animate-fade-in" style={{ animationDelay:`${i*0.04}s`, flexDirection:'column', alignItems:'flex-start', gap:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', width:'100%' }}>
                <div style={{ flex:1 }}>
                  <h3 style={{ fontWeight:'600', fontSize:'15px', marginBottom:'2px' }}>{m.machine_type}</h3>
                  <p style={{ fontSize:'13px', color:'var(--text-secondary)' }}>{m.quantity} {m.unit}</p>
                  {m.operator_note && <p style={{ fontSize:'12px', color:'var(--text-tertiary)', marginTop:'2px' }}>{m.operator_note}</p>}
                  <EntryMeta entry={m} />
                </div>
              </div>
              {(m.fuel_receipt_url?.length > 0 || m.challan_photo_url?.length > 0) && (
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', paddingTop:'6px', borderTop:'1px solid var(--border-color)', width:'100%' }}>
                  {m.fuel_receipt_url?.map((url,idx) => <img key={`f${idx}`} src={url} className="img-thumb" onClick={() => { setViewerImages(m.fuel_receipt_url); setViewerIndex(idx); setViewerMeta({ name:m.entered_by_name||"User", created_at:m.created_at }); setViewerOpen(true); }} />)}
                  {m.challan_photo_url?.map((url,idx) => <img key={`c${idx}`} src={url} className="img-thumb" onClick={() => { setViewerImages(m.challan_photo_url); setViewerIndex(idx); setViewerMeta({ name:m.entered_by_name||"User", created_at:m.created_at }); setViewerOpen(true); }} />)}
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

export default MachineryPage;
