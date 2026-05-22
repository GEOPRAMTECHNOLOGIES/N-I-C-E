import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/UI';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!form.email || !form.password) { setError('All fields required'); return; }
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      nav('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '32px',
    }} className="grid-bg">
      <div className="animate-scale-in" style={{
        background: 'var(--surface)', border: '1px solid var(--border2)',
        borderRadius: 'var(--radius-xl)', padding: '40px', width: '100%', maxWidth: '400px',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Admin Login</h1>
          <p style={{ color: 'var(--text2)', fontSize: '14px' }}>Geopram Services Dashboard</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Email Address" type="email" placeholder="admin@geopram.com"
            icon="✉️" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
          />
          <Input
            label="Password" type="password" placeholder="••••••••"
            icon="🔑" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
          />
          {error && (
            <div style={{
              background: 'var(--danger-dim)', border: '1px solid var(--danger)',
              borderRadius: 'var(--radius-sm)', padding: '10px 14px',
              fontSize: '13px', color: 'var(--danger)',
            }}>⚠️ {error}</div>
          )}
          <Button type="submit" fullWidth size="lg" loading={loading}>
            {loading ? 'Signing in...' : 'Sign in to Dashboard'}
          </Button>
        </form>
      </div>
    </div>
  );
}
