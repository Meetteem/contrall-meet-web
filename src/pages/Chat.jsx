import { formatChatTime, formatDayHeader } from '../utils/time';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { io } from 'socket.io-client';
import {
  Send, MessageSquare, CornerDownRight, ChevronDown, ChevronUp,
  Package, Receipt, Settings, FileText, RefreshCw, AlertCircle,
  X, Paperclip, Image, Film, Music, File, Download
} from 'lucide-react';

const BACKEND_URL = 'https://contrall-backend.onrender.com';

const roleColors = {
  'Owner':           { bg:'rgba(255,255,255,0.1)',    color:'white',     border:'rgba(255,255,255,0.2)' },
  'Project Manager': { bg:'rgba(45,168,102,0.15)',    color:'#2da866',   border:'transparent' },
  'Accountant':      { bg:'rgba(212,138,26,0.15)',    color:'#d48a1a',   border:'transparent' },
  'Site Supervisor': { bg:'rgba(100,130,220,0.15)',   color:'#6483dc',   border:'transparent' },
};
const entityIcons = { expense:Receipt, material:Package, machinery:Settings, report:FileText };

const EntityBadge = ({ type, summary }) => {
  const Icon = entityIcons[type];
  if (!Icon || !summary) return null;
  return (
    <div style={{ display:'inline-flex', alignItems:'center', gap:'5px', padding:'3px 8px', borderRadius:'5px', fontSize:'11px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', color:'var(--text-secondary)', marginBottom:'4px' }}>
      <Icon size={11}/><span style={{ textTransform:'capitalize' }}>{type}</span><span style={{ color:'var(--text-tertiary)' }}>·</span><span>{summary}</span>
    </div>
  );
};

const RoleBadge = ({ role }) => {
  const c = roleColors[role] || roleColors['Site Supervisor'];
  return <span style={{ fontSize:'10px', fontWeight:'600', padding:'1px 7px', borderRadius:'4px', background:c.bg, color:c.color, border:`1px solid ${c.border}`, letterSpacing:'0.02em', textTransform:'capitalize' }}>{role||'Member'}</span>;
};

// Render file attachments inside a bubble
const AttachmentPreview = ({ url, name, isOwn }) => {
  const ext = (url.split('?')[0].split('.').pop() || '').toLowerCase();
  const isImage = ['jpg','jpeg','png','gif','webp','heic'].includes(ext);
  const isVideo = ['mp4','mov','avi','webm','mkv'].includes(ext);
  const isAudio = ['mp3','aac','wav','ogg','m4a'].includes(ext);

  if (isImage) return (
    <a href={url} target="_blank" rel="noreferrer" style={{ display:'block', marginTop:'6px' }}>
      <img src={url} alt="" style={{ maxWidth:'240px', maxHeight:'200px', borderRadius:'8px', objectFit:'cover', display:'block' }} />
    </a>
  );
  if (isVideo) return (
    <video src={url} controls style={{ maxWidth:'260px', borderRadius:'8px', marginTop:'6px', display:'block' }} />
  );
  if (isAudio) return (
    <audio src={url} controls style={{ width:'220px', marginTop:'6px', display:'block' }} />
  );
  return (
    <a href={url} target="_blank" rel="noreferrer" style={{ display:'inline-flex', alignItems:'center', gap:'7px', marginTop:'6px', padding:'8px 12px', borderRadius:'8px', background: isOwn ? 'rgba(255,255,255,0.15)' : 'var(--bg-overlay)', border:`1px solid ${isOwn ? 'rgba(255,255,255,0.2)' : 'var(--border-color)'}`, color: isOwn ? 'white' : 'var(--text-primary)', textDecoration:'none', fontSize:'12px', maxWidth:'220px' }}>
      <File size={14}/><span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{name || 'Download file'}</span><Download size={11}/>
    </a>
  );
};

const Message = ({ msg, currentUserId, onReply }) => {
  const [showReplies, setShowReplies]     = useState(false);
  const [replyText, setReplyText]         = useState('');
  const [showReplyInput, setShowReplyInput] = useState(false);
  const isOwn = msg.sender_id === currentUserId;
  const replies = msg.replies?.filter(r => r !== null) || [];

  const handleReply = () => {
    if (!replyText.trim()) return;
    onReply(msg.id, replyText.trim(), msg.chat_room_id);
    setReplyText(''); setShowReplyInput(false);
  };

  const isFileMsg = msg.message_type === 'file' || msg.message_type === 'image' || msg.message_type === 'audio' || msg.message_type === 'video';

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems: isOwn ? 'flex-end' : 'flex-start', marginBottom:'14px', animation:'fadeIn 0.2s ease' }}>
      <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'4px', flexDirection: isOwn ? 'row-reverse' : 'row' }}>
        <div style={{ width:'26px', height:'26px', borderRadius:'50%', background: isOwn ? 'var(--primary-color)' : 'var(--bg-overlay)', border:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'10px', fontWeight:'700', color: isOwn ? 'var(--primary-text)' : 'var(--text-primary)', flexShrink:0 }}>
          {msg.sender_name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <span style={{ fontSize:'12px', fontWeight:'600', color:'var(--text-primary)' }}>{isOwn ? 'You' : (msg.sender_name||'Unknown')}</span>
        {msg.sender_role && <RoleBadge role={msg.sender_role} />}
        <span style={{ fontSize:'11px', color:'var(--text-tertiary)' }}>{formatChatTime(msg.created_at)}</span>
      </div>

      <div style={{ maxWidth:'72%', padding:'10px 14px', borderRadius: isOwn ? '16px 4px 16px 16px' : '4px 16px 16px 16px', background: isOwn ? 'var(--primary-color)' : 'var(--bg-surface)', border: isOwn ? 'none' : '1px solid var(--border-color)', color: isOwn ? 'var(--primary-text)' : 'var(--text-primary)', boxShadow:'var(--shadow-xs)', wordBreak:'break-word' }}>
        {msg.related_entity_type && <EntityBadge type={msg.related_entity_type} summary={msg.related_entity_summary} />}
        {isFileMsg
          ? <AttachmentPreview url={msg.content} name={msg.file_name} isOwn={isOwn} />
          : <p style={{ fontSize:'14px', lineHeight:'1.5', margin:0 }}>{msg.content}</p>
        }
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:'10px', marginTop:'4px', flexDirection: isOwn ? 'row-reverse' : 'row' }}>
        <button onClick={() => setShowReplyInput(v => !v)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'11px', color:'var(--text-tertiary)', display:'flex', alignItems:'center', gap:'3px', padding:'2px 4px', fontFamily:'var(--font-body)' }}
          onMouseEnter={e => e.currentTarget.style.color='var(--text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
        ><CornerDownRight size={11}/> Reply</button>
        {replies.length > 0 && (
          <button onClick={() => setShowReplies(v => !v)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'11px', color:'var(--text-tertiary)', display:'flex', alignItems:'center', gap:'3px', padding:'2px 4px', fontFamily:'var(--font-body)' }}
            onMouseEnter={e => e.currentTarget.style.color='var(--text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
          >{showReplies ? <ChevronUp size={11}/> : <ChevronDown size={11}/>} {replies.length} {replies.length === 1 ? 'reply' : 'replies'}</button>
        )}
      </div>

      {showReplies && replies.length > 0 && (
        <div style={{ marginTop:'6px', paddingLeft: isOwn ? '0' : '16px', paddingRight: isOwn ? '16px' : '0', display:'flex', flexDirection:'column', gap:'6px', maxWidth:'70%' }}>
          {replies.map(r => r && (
            <div key={r.id} style={{ padding:'8px 12px', borderRadius:'10px', background:'var(--bg-elevated)', border:'1px solid var(--border-color)', fontSize:'13px', color:'var(--text-primary)', lineHeight:'1.5' }}>
              <div style={{ fontSize:'11px', color:'var(--text-tertiary)', marginBottom:'3px' }}>{formatChatTime(r.created_at)}</div>
              {r.content}
            </div>
          ))}
        </div>
      )}

      {showReplyInput && (
        <div style={{ marginTop:'6px', display:'flex', gap:'6px', maxWidth:'70%', width:'100%', flexDirection: isOwn ? 'row-reverse' : 'row' }}>
          <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Write a reply…"
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleReply()}
            className="input-field" style={{ fontSize:'13px', height:'36px', padding:'6px 12px', flex:1 }} autoFocus />
          <button onClick={handleReply} disabled={!replyText.trim()} className="btn-primary" style={{ height:'36px', padding:'0 12px' }}><Send size={13}/></button>
          <button onClick={() => { setShowReplyInput(false); setReplyText(''); }} className="btn-secondary" style={{ height:'36px', padding:'0 10px' }}><X size={13}/></button>
        </div>
      )}
    </div>
  );
};

// ─── Main Chat Page ───────────────────────────────────────────────────────────
const ChatPage = () => {
  const { selectedProject, user } = useAuth();
  const projectId = selectedProject?.id;

  const [chatRoomId, setChatRoomId] = useState(null);
  const [messages, setMessages]     = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading]       = useState(true);
  const [sending, setSending]       = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [connected, setConnected]   = useState(false);
  const [error, setError]           = useState(null);

  const socketRef     = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef      = useRef(null);
  const fileInputRef  = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior:'smooth' });
  }, []);

  useEffect(() => {
    if (!projectId) return;
    let socket;
    const init = async () => {
      setLoading(true); setError(null);
      try {
        const roomRes = await api.get(`/chat/room/project/${projectId}`);
        const roomId  = roomRes.data.id;
        setChatRoomId(roomId);
        const msgRes  = await api.get(`/chat/messages/${roomId}`);
        setMessages(msgRes.data || []);

        socket = io(BACKEND_URL, { transports:['websocket','polling'], reconnection:true, reconnectionDelay:1000, reconnectionAttempts:5 });
        socketRef.current = socket;
        socket.on('connect',       () => { setConnected(true); socket.emit('join_room', { chatRoomId:roomId }); });
        socket.on('disconnect',    () => setConnected(false));
        socket.on('connect_error', () => setConnected(false));
        socket.on('receive_message', (msg) => {
          setMessages(prev => prev.find(m => m.id === msg.id) ? prev : [...prev, msg]);
        });
        socket.on('receive_reply', (reply) => {
          setMessages(prev => prev.map(m => {
            if (m.id !== reply.message_id) return m;
            const existing = m.replies?.filter(r => r !== null) || [];
            if (existing.find(r => r.id === reply.id)) return m;
            return { ...m, replies:[...existing, reply] };
          }));
        });
      } catch (err) {
        console.error('Chat init error:', err);
        setError('Failed to load chat. Please check your connection.');
      } finally { setLoading(false); }
    };
    init();
    return () => { if (socket) socket.disconnect(); socketRef.current = null; };
  }, [projectId]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = useCallback(async () => {
    const content = newMessage.trim();
    if (!content || !chatRoomId || sending) return;
    setSending(true); setNewMessage('');
    const payload = { chat_room_id:chatRoomId, sender_id:user?.id, content, message_type:'text' };
    try {
      if (socketRef.current?.connected) socketRef.current.emit('send_message', payload);
      else {
        const res = await api.post('/chat/message', payload);
        setMessages(prev => prev.find(m => m.id === res.data.id) ? prev : [...prev, res.data]);
      }
    } catch (err) { console.error(err); setNewMessage(content); }
    finally { setSending(false); inputRef.current?.focus(); }
  }, [newMessage, chatRoomId, sending, user]);

  // ── File upload for chat ──────────────────────────────────────────────────
  const handleFileAttach = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !chatRoomId) return;
    e.target.value = '';
    setUploading(true);

    try {
      const res = await api.post('/upload-url', { fileName:file.name, fileType:file.type });
      const { uploadUrl, fileUrl } = res.data;
      await fetch(uploadUrl, { method:'PUT', body:file, headers:{ 'Content-Type':file.type } });

      // Determine message_type
      let messageType = 'file';
      if (file.type.startsWith('image/'))  messageType = 'image';
      if (file.type.startsWith('video/'))  messageType = 'video';
      if (file.type.startsWith('audio/'))  messageType = 'audio';

      const payload = { chat_room_id:chatRoomId, sender_id:user?.id, content:fileUrl, message_type:messageType, file_name:file.name };
      if (socketRef.current?.connected) socketRef.current.emit('send_message', payload);
      else {
        const msgRes = await api.post('/chat/message', payload);
        setMessages(prev => prev.find(m => m.id === msgRes.data.id) ? prev : [...prev, msgRes.data]);
      }
    } catch (err) { console.error('File upload error:', err); alert('File upload failed. Please try again.'); }
    finally { setUploading(false); }
  };

  const handleReply = useCallback(async (messageId, content, roomId) => {
    try {
      if (socketRef.current?.connected) socketRef.current.emit('reply_message', { message_id:messageId, sender_id:user?.id, content, chat_room_id:roomId||chatRoomId });
      else {
        await api.post('/chat/reply', { message_id:messageId, content });
        const msgRes = await api.get(`/chat/messages/${chatRoomId}`);
        setMessages(msgRes.data || []);
      }
    } catch (err) { console.error(err); }
  }, [chatRoomId, user]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  if (!projectId) return <div className="empty-state" style={{ height:'60vh' }}><MessageSquare size={36}/><span>Select a project to view the chat</span></div>;

  const grouped = messages.reduce((acc, msg) => {
    const day = new Date(msg.created_at).toLocaleDateString('en-IN', { timeZone:'Asia/Kolkata' });
    if (!acc[day]) acc[day] = [];
    acc[day].push(msg);
    return acc;
  }, {});

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 60px - 56px)', minHeight:'400px', background:'var(--bg-main)' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', background:'var(--bg-surface)', border:'1px solid var(--border-color)', borderRadius:'var(--radius-lg)', marginBottom:'16px', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'38px', height:'38px', borderRadius:'10px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <MessageSquare size={18} color="var(--text-secondary)" />
          </div>
          <div>
            <div style={{ fontWeight:'700', fontSize:'15px', letterSpacing:'-0.01em' }}>{selectedProject?.name}</div>
            <div style={{ fontSize:'12px', color:'var(--text-tertiary)' }}>Project Chat · {messages.length} message{messages.length !== 1 ? 's' : ''}</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          {connected
            ? <><div style={{ width:'7px', height:'7px', borderRadius:'50%', background:'var(--success)' }}/><span style={{ fontSize:'12px', color:'var(--success)' }}>Live</span></>
            : <><div style={{ width:'7px', height:'7px', borderRadius:'50%', background:'var(--danger)' }}/><span style={{ fontSize:'12px', color:'var(--text-tertiary)' }}>Reconnecting…</span></>
          }
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'0 4px', display:'flex', flexDirection:'column' }}>
        {loading ? <div className="loading-state">Loading messages…</div>
          : error ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:'12px' }}>
              <AlertCircle size={28} color="var(--danger)"/>
              <p style={{ color:'var(--text-secondary)', fontSize:'14px', textAlign:'center' }}>{error}</p>
              <button className="btn-secondary" style={{ gap:'6px', fontSize:'13px' }} onClick={() => window.location.reload()}><RefreshCw size={13}/> Retry</button>
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-state" style={{ flex:1, justifyContent:'center' }}>
              <MessageSquare size={32}/><span>No messages yet</span><span style={{ fontSize:'13px' }}>Be the first to say something to the team</span>
            </div>
          ) : (
            Object.entries(grouped).map(([day, dayMsgs]) => (
              <div key={day}>
                <div style={{ display:'flex', alignItems:'center', gap:'12px', margin:'20px 0 16px', color:'var(--text-tertiary)', fontSize:'11px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                  <div style={{ flex:1, height:'1px', background:'var(--border-color)' }}/>
                  {formatDayHeader(dayMsgs[0]?.created_at)}
                  <div style={{ flex:1, height:'1px', background:'var(--border-color)' }}/>
                </div>
                {dayMsgs.map(msg => <Message key={msg.id} msg={msg} currentUserId={user?.id} onReply={handleReply} />)}
              </div>
            ))
          )
        }
        <div ref={messagesEndRef} />
      </div>

      {/* Upload progress indicator */}
      {uploading && (
        <div style={{ padding:'8px 14px', background:'var(--bg-overlay)', borderRadius:'8px', fontSize:'12px', color:'var(--text-secondary)', textAlign:'center', marginBottom:'8px' }}>
          Uploading file…
        </div>
      )}

      {/* Input bar */}
      <div style={{ padding:'14px 0 0', borderTop:'1px solid var(--border-color)', flexShrink:0, marginTop:'8px' }}>
        {/* Hidden file input — accepts all file types */}
        <input ref={fileInputRef} type="file" style={{ display:'none' }} accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt" onChange={handleFileAttach} />

        <div style={{ display:'flex', gap:'8px', alignItems:'flex-end', background:'var(--bg-surface)', border:'1.5px solid var(--border-color)', borderRadius:'var(--radius-lg)', padding:'10px 14px', transition:'border-color 0.15s ease' }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
          onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
        >
          {/* Attach button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title="Attach file, photo, video or audio"
            style={{ width:'36px', height:'36px', borderRadius:'8px', background:'var(--bg-overlay)', border:'1px solid var(--border-color)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text-secondary)', flexShrink:0, transition:'all 0.15s', opacity: uploading ? 0.5 : 1 }}
            onMouseEnter={e => { e.currentTarget.style.background='var(--bg-elevated)'; e.currentTarget.style.color='var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background='var(--bg-overlay)'; e.currentTarget.style.color='var(--text-secondary)'; }}
          >
            <Paperclip size={16} />
          </button>

          <textarea ref={inputRef} value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Message the team…" rows={1}
            style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--text-primary)', fontSize:'14px', fontFamily:'var(--font-body)', resize:'none', lineHeight:'1.5', maxHeight:'120px', overflow:'auto', padding:0 }}
            onInput={e => { e.target.style.height='auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; }}
          />
          <button onClick={sendMessage} disabled={!newMessage.trim() || sending} className="btn-primary"
            style={{ height:'36px', width:'36px', padding:'0', borderRadius:'8px', flexShrink:0, opacity: !newMessage.trim() || sending ? 0.5 : 1 }}>
            <Send size={15}/>
          </button>
        </div>
        <p style={{ fontSize:'11px', color:'var(--text-tertiary)', marginTop:'6px', paddingLeft:'2px' }}>
          Enter to send · Shift+Enter for new line · 📎 attach photos, videos, audio or files
        </p>
      </div>
    </div>
  );
};

export default ChatPage;
