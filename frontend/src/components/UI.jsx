import React from 'react';

// ─── Button ──────────────────────────────────────────────────────────────────
export const Button = ({ children, variant = 'primary', size = 'md', loading, fullWidth, className = '', ...props }) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', fontFamily: 'var(--font-body)', fontWeight: 600,
    borderRadius: 'var(--radius-sm)', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'var(--transition)', whiteSpace: 'nowrap', width: fullWidth ? '100%' : 'auto',
    opacity: loading ? 0.7 : 1,
  };
  const sizes = {
    sm: { padding: '7px 14px', fontSize: '13px' },
    md: { padding: '11px 22px', fontSize: '14px' },
    lg: { padding: '14px 28px', fontSize: '15px' },
  };
  const variants = {
    primary: { background: 'var(--accent)', color: '#000' },
    secondary: { background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border2)' },
    danger: { background: 'var(--danger)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border)' },
  };
  return (
    <button style={{ ...base, ...sizes[size], ...variants[variant] }} disabled={loading} className={className} {...props}>
      {loading ? <Spinner size={14} /> : null}
      {children}
    </button>
  );
};

// ─── Spinner ─────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 20, color = 'var(--accent)' }) => (
  <div style={{
    width: size, height: size, border: `2px solid rgba(255,255,255,0.1)`,
    borderTopColor: color, borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', flexShrink: 0,
  }} />
);

// ─── Input ───────────────────────────────────────────────────────────────────
export const Input = ({ label, error, icon, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    {label && <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text2)', letterSpacing: '0.3px' }}>{label}</label>}
    <div style={{ position: 'relative' }}>
      {icon && <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>{icon}</span>}
      <input style={{
        width: '100%', background: 'var(--surface2)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border2)'}`,
        borderRadius: 'var(--radius-sm)', padding: icon ? '11px 12px 11px 38px' : '11px 14px',
        color: 'var(--text)', fontSize: '14px', outline: 'none', transition: 'var(--transition)',
      }}
      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
      onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border2)'}
      {...props} />
    </div>
    {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
  </div>
);

// ─── Select ──────────────────────────────────────────────────────────────────
export const Select = ({ label, children, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    {label && <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text2)' }}>{label}</label>}
    <select style={{
      width: '100%', background: 'var(--surface2)', border: '1px solid var(--border2)',
      borderRadius: 'var(--radius-sm)', padding: '11px 14px', color: 'var(--text)',
      fontSize: '14px', outline: 'none', cursor: 'pointer',
    }} {...props}>{children}</select>
  </div>
);

// ─── Badge ───────────────────────────────────────────────────────────────────
export const Badge = ({ children, color = 'accent' }) => {
  const colors = {
    accent: { bg: 'var(--accent-dim)', text: 'var(--accent)' },
    success: { bg: 'var(--success-dim)', text: 'var(--success)' },
    warn: { bg: 'var(--warn-dim)', text: 'var(--warn)' },
    danger: { bg: 'var(--danger-dim)', text: 'var(--danger)' },
    blue: { bg: 'var(--blue-dim)', text: 'var(--blue)' },
    muted: { bg: 'var(--surface3)', text: 'var(--text2)' },
  };
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
      fontSize: '11px', fontWeight: 600, letterSpacing: '0.3px',
      background: colors[color]?.bg, color: colors[color]?.text,
    }}>{children}</span>
  );
};

// ─── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, style = {}, hover = false, onClick }) => (
  <div onClick={onClick} style={{
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '24px',
    transition: hover ? 'var(--transition)' : 'none',
    cursor: hover ? 'pointer' : 'default',
    ...style,
  }}
  onMouseEnter={hover ? e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; } : null}
  onMouseLeave={hover ? e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; } : null}
  >{children}</div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, children, title }) => {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '20px', animation: 'fadeIn 0.2s ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--surface)', border: '1px solid var(--border2)',
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: '460px',
        padding: '28px', position: 'relative', animation: 'scaleIn 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{
            background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text2)',
            width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
export const StatCard = ({ label, value, sub, icon, color = 'accent' }) => {
  const colors = { accent: 'var(--accent)', success: 'var(--success)', warn: 'var(--warn)', danger: 'var(--danger)', blue: 'var(--blue)' };
  return (
    <Card style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
        <span style={{ fontSize: '22px' }}>{icon}</span>
      </div>
      <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-display)', color: colors[color], lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '6px' }}>{sub}</div>}
    </Card>
  );
};

// ─── Toast ────────────────────────────────────────────────────────────────────
export const Toast = ({ message, type = 'success', onClose }) => (
  <div style={{
    position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
    background: type === 'success' ? 'var(--success)' : 'var(--danger)',
    color: '#fff', padding: '14px 20px', borderRadius: 'var(--radius)',
    fontSize: '14px', fontWeight: 500, maxWidth: '360px',
    animation: 'fadeUp 0.3s ease', boxShadow: 'var(--shadow-lg)',
    display: 'flex', alignItems: 'center', gap: '10px',
  }}>
    {type === 'success' ? '✅' : '❌'} {message}
  </div>
);
