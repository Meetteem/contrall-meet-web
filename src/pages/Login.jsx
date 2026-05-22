import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, ArrowRight, ChevronLeft, Phone, Hash, Mail, ExternalLink } from 'lucide-react';
import api from '../api';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/send-otp', { phone_number: phone });
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', { phone_number: phone, otp });
      const { user, token, projects } = response.data.data;
      login(user, token, projects);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid OTP or insufficient permissions');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Contact Us Modal */}
      {showContact && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999,
          backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }} onClick={() => setShowContact(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: '16px',
            padding: '32px', maxWidth: '400px', width: '100%',
            boxShadow: '0 24px 64px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontWeight: '700', fontSize: '18px', marginBottom: '4px', color: '#0c0c0c' }}>Contact Us</h3>
                <p style={{ color: '#6b6b6b', fontSize: '13px' }}>Get in touch with the ContrAll team</p>
              </div>
              <button onClick={() => setShowContact(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9e9e9e', fontSize: '20px', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <a href="mailto:support@contrall.in" style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 16px', borderRadius: '10px',
                border: '1px solid #e4e4e3', color: '#0c0c0c',
                textDecoration: 'none', transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f4f4f3'}
              onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#f4f4f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mail size={17} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '13px' }}>Email Support</div>
                  <div style={{ fontSize: '12px', color: '#6b6b6b' }}>support@contrall.in</div>
                </div>
              </a>
              <a href="https://contrall.in" target="_blank" rel="noreferrer" style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 16px', borderRadius: '10px',
                border: '1px solid #e4e4e3', color: '#0c0c0c',
                textDecoration: 'none', transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f4f4f3'}
              onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#f4f4f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ExternalLink size={17} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '13px' }}>Website</div>
                  <div style={{ fontSize: '12px', color: '#6b6b6b' }}>contrall.in</div>
                </div>
              </a>
              <a href="tel:+911800000000" style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 16px', borderRadius: '10px',
                border: '1px solid #e4e4e3', color: '#0c0c0c',
                textDecoration: 'none', transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f4f4f3'}
              onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#f4f4f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Phone size={17} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '13px' }}>Phone Support</div>
                  <div style={{ fontSize: '12px', color: '#6b6b6b' }}>+91 1800 000 000</div>
                </div>
              </a>
            </div>
            <p style={{ fontSize: '11px', color: '#9e9e9e', textAlign: 'center', marginTop: '20px' }}>Mon–Fri, 9 AM – 6 PM IST</p>
          </div>
        </div>
      )}

      {/* Left panel */}
      <div className="login-left">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`, backgroundSize: '40px 40px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={18} color="white" />
            </div>
            <span style={{ fontSize: '17px', fontWeight: '700', color: 'white', letterSpacing: '-0.01em' }}>ContrAll</span>
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <p style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '20px' }}>Construction Management</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: '400', color: 'white', lineHeight: '1.2', letterSpacing: '-0.02em', marginBottom: '20px' }}>
            Oversee every<br />site, in one place.
          </h1>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.45)', lineHeight: '1.7', maxWidth: '300px' }}>
            Real-time visibility across all your construction projects — materials, machinery, expenses, and team.
          </p>
        </div>
        <div style={{ position: 'relative', display: 'flex', gap: '24px' }}>
          {['Projects', 'Materials', 'Reports', 'Team'].map(item => (
            <div key={item}><div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item}</div></div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="login-right">
        <div style={{ width: '100%', maxWidth: '360px', animation: 'fadeIn 0.4s ease' }}>
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px' }}>
              {step === 'phone' ? 'Sign in' : 'Enter OTP'}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              {step === 'phone' ? 'Enter your phone number to receive a verification code.' : `We sent a 6-digit code to ${phone}`}
            </p>
          </div>

          {error && <div className="alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <label className="form-label"><span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Phone size={12} /> Phone Number</span></label>
                <input type="tel" className="input-field" placeholder="+91 9876543210" value={phone} onChange={e => setPhone(e.target.value)} required style={{ fontSize: '15px' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', height: '44px', fontSize: '15px', marginTop: '8px' }} disabled={loading}>
                {loading ? 'Sending...' : 'Send Verification Code'}{!loading && <ArrowRight size={16} />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label className="form-label"><span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Hash size={12} /> Verification Code</span></label>
                <input type="text" className="input-field" placeholder="000000" value={otp} onChange={e => setOtp(e.target.value)} required maxLength={6}
                  style={{ textAlign: 'center', letterSpacing: '12px', fontSize: '24px', fontWeight: '600', height: '60px' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', height: '44px', fontSize: '15px', marginBottom: '10px', marginTop: '8px' }} disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Sign In'}{!loading && <ArrowRight size={16} />}
              </button>
              <button type="button" className="btn-secondary" style={{ width: '100%', height: '44px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={() => setStep('phone')}>
                <ChevronLeft size={15} /> Change Phone Number
              </button>
            </form>
          )}

          <div style={{ marginTop: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Secure access for project owners only</p>
            <button
              onClick={() => setShowContact(true)}
              style={{
                background: 'none', border: '1px solid var(--border-color)',
                borderRadius: '6px', padding: '5px 12px',
                fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)',
                cursor: 'pointer', fontFamily: 'var(--font-body)',
                transition: 'all 0.15s ease', display: 'flex', alignItems: 'center', gap: '5px'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            >
              <Mail size={11} /> Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
