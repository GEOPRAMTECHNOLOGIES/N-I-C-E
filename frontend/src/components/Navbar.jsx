import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(5,12,24,0.85)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 32px', height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', background: 'var(--accent)',
            borderRadius: '10px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '18px',
          }}>🗺️</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px', color: 'var(--text)', lineHeight: 1 }}>
              Geo<span style={{ color: 'var(--accent)' }}>pram</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text3)', letterSpacing: '1px' }}>GEOSPATIAL SERVICES</div>
          </div>
        </div>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {!isAdmin && (
          <>
            <Link to="/" style={navLink(location.pathname === '/')}>Services</Link>
            <Link to="/about" style={navLink(location.pathname === '/about')}>About</Link>
          </>
        )}
        {admin ? (
          <>
            <Link to="/admin" style={navLink(isAdmin)}>Dashboard</Link>
            <button onClick={logout} style={{
              background: 'var(--danger-dim)', border: '1px solid var(--danger)', color: 'var(--danger)',
              padding: '7px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontSize: '13px', fontWeight: 600,
            }}>Logout</button>
          </>
        ) : (
          <Link to="/admin/login" style={{
            background: 'var(--accent-dim)', border: '1px solid var(--accent)', color: 'var(--accent)',
            padding: '7px 16px', borderRadius: 'var(--radius-sm)', textDecoration: 'none',
            fontSize: '13px', fontWeight: 600,
          }}>Admin</Link>
        )}
      </div>
    </nav>
  );
}

const navLink = (active) => ({
  textDecoration: 'none', padding: '7px 14px', borderRadius: 'var(--radius-sm)',
  fontSize: '14px', fontWeight: 500,
  color: active ? 'var(--accent)' : 'var(--text2)',
  background: active ? 'var(--accent-dim)' : 'transparent',
});
