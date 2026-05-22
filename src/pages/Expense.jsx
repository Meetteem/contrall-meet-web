import React, { useEffect, useState } from "react";
import api from "../api";
import ImageViewer from "../components/ImageViewer";
import { useAuth } from "../context/AuthContext";
import { Receipt, Plus, X, Image, Clock, User } from "lucide-react";
import { formatDateTime } from "../utils/time";

const EXPENSE_CATEGORIES = [
  "Labour / Wages","Equipment Rental","Material Purchase",
  "Transport / Logistics","Fuel","Maintenance & Repair",
  "Contractor Payment","Sub-Contractor","Security",
  "Utilities (Water/Power)","Food & Accommodation",
  "Professional Fees","Site Setup / Overhead",
  "Government Fees / Permits","Insurance","Miscellaneous","Other"
];

const EntryMeta = ({ entry }) => (
  <div style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'11px', color:'var(--text-tertiary)', flexWrap:'wrap', marginTop:'4px' }}>
    {entry.entered_by_name && <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><User size={10}/>{entry.entered_by_name}</span>}
    <span style={{ display:'flex', alignItems:'center', gap:'3px' }}><Clock size={10}/>{formatDateTime(entry.created_at)}</span>
  </div>
);

const AmountTag = ({ currency, amount }) => (
  <div style={{ display:'inline-flex', alignItems:'baseline', gap:'3px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', borderRadius:'7px', padding:'4px 10px', fontWeight:'700', fontSize:'15px', color:'var(--text-primary)', whiteSpace:'nowrap' }}>
    <span style={{ fontSize:'11px', color:'var(--text-secondary)', fontWeight:'500' }}>{currency}</span>
    {parseFloat(amount).toLocaleString('en-IN')}
  </div>
);

const ExpensesPage = () => {
  const [expenses, setExpenses]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [form, setForm]                   = useState({ category:"", custom_category:"", amount:"", currency:"INR", note:"" });
  const [billImages, setBillImages]       = useState([]);
  const [challanImages, setChallanImages] = useState([]);
  const [showForm, setShowForm]           = useState(false);
  const [viewerOpen, setViewerOpen]       = useState(false);
  const [viewerImages, setViewerImages]   = useState([]);
  const [viewerIndex, setViewerIndex]     = useState(0);
  const [viewerMeta, setViewerMeta]       = useState(null);
  const { selectedProject } = useAuth();
  const projectId = selectedProject?.id;

  const fetchExpenses = async () => {
    try { const res = await api.get(`/projects/${projectId}/expenses`); setExpenses(res.data.data || []); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };
  useEffect(() => { if (projectId) fetchExpenses(); }, [projectId]);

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
    await api.post(`/projects/${projectId}/expenses`, {
      category:catName, amount:parseFloat(form.amount),
      currency:form.currency, note:form.note, tags:[],
      bill_photo_url:billUrls.filter(Boolean), challan_photo_url:chalUrls.filter(Boolean)
    });
    setForm({ category:"", custom_category:"", amount:"", currency:"INR", note:"" });
    setBillImages([]); setChallanImages([]); setShowForm(false); fetchExpenses();
  };

  const total = expenses.reduce((s,e) => s + parseFloat(e.amount||0), 0);
  if (!projectId) return <div className="loading-state">Select a project first</div>;
  if (loading)    return <div className="loading-state">Loading expenses…</div>;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">
            {expenses.length} entr{expenses.length !== 1 ? 'ies' : 'y'}
            {expenses.length > 0 && <> · Total: <strong style={{ color:'var(--text-primary)' }}>₹{total.toLocaleString('en-IN')}</strong></>}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={showForm ? "btn-secondary" : "btn-primary"}>
          {showForm ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Expense</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-panel">
          <div className="grid-cols-2-1-100">
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field" style={{ appearance:'auto' }} required>
                <option value="" disabled>Select category…</option>
                {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Amount</label>
              <input name="amount" type="number" value={form.amount} onChange={handleChange} placeholder="0.00" className="input-field" required min="0" step="any" />
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Currency</label>
              <select name="currency" value={form.currency} onChange={handleChange} className="input-field" style={{ appearance:'auto' }}>
                {['INR','USD','EUR','AED','GBP'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {form.category === 'Other' && (
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Specify Category</label>
              <input name="custom_category" placeholder="Enter expense category" value={form.custom_category} onChange={handleChange} className="input-field" required />
            </div>
          )}

          <div className="form-group" style={{ marginBottom:0 }}>
            <label className="form-label">Note</label>
            <input name="note" value={form.note||''} onChange={handleChange} placeholder="Invoice no., vendor name, etc." className="input-field" />
          </div>

          <div className="grid-cols-2" style={{ marginTop:'4px' }}>
            {[['bill','Bill Photos',billImages],['challan','Challan Photos',challanImages]].map(([type,label,imgs]) => (
              <div key={type}>
                <label className="form-label" style={{ display:'flex', alignItems:'center', gap:'5px', marginBottom:'6px' }}><Image size={12}/> {label}</label>
                <div className="file-input-wrapper"><input type="file" multiple onChange={e => handleFileChange(e, type)} /></div>
                {imgs.length > 0 && <div style={{ display:'flex', gap:'8px', marginTop:'8px', flexWrap:'wrap' }}>{imgs.map((img,i) => <img key={i} src={img.preview} className="img-thumb" style={{ width:'52px',height:'52px' }} />)}</div>}
              </div>
            ))}
          </div>

          <div style={{ display:'flex', gap:'10px', paddingTop:'4px' }}>
            <button type="submit" className="btn-primary">Submit Expense</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
        {expenses.length === 0
          ? <div className="empty-state"><Receipt size={32}/><span>No expenses logged yet</span></div>
          : expenses.map((e,i) => (
            <div key={e.id} className="item-card animate-fade-in" style={{ animationDelay:`${i*0.04}s`, flexDirection:'column', alignItems:'flex-start', gap:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', width:'100%', gap:'12px' }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <h3 style={{ fontWeight:'600', fontSize:'15px', marginBottom:'2px' }}>{e.category}</h3>
                  {e.note && <p style={{ fontSize:'12px', color:'var(--text-tertiary)', marginBottom:'2px' }}>{e.note}</p>}
                  <EntryMeta entry={e} />
                </div>
                <AmountTag currency={e.currency} amount={e.amount} />
              </div>
              {(e.bill_photo_url?.length > 0 || e.challan_photo_url?.length > 0) && (
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', paddingTop:'8px', borderTop:'1px solid var(--border-color)', width:'100%' }}>
                  {e.bill_photo_url?.map((url,idx) => <img key={`b${idx}`} src={url} className="img-thumb" onClick={() => { setViewerImages(e.bill_photo_url); setViewerIndex(idx); setViewerMeta({ name:e.entered_by_name||"User", created_at:e.created_at }); setViewerOpen(true); }} />)}
                  {e.challan_photo_url?.map((url,idx) => <img key={`c${idx}`} src={url} className="img-thumb" onClick={() => { setViewerImages(e.challan_photo_url); setViewerIndex(idx); setViewerMeta({ name:e.entered_by_name||"User", created_at:e.created_at }); setViewerOpen(true); }} />)}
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

export default ExpensesPage;
