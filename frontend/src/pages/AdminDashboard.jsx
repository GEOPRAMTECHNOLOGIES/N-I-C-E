import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StatCard, Button, Badge, Input, Select, Spinner, Card, Toast } from '../components/UI';
import api from '../utils/api';

const CATEGORY_COLORS = { Survey:'accent', GIS:'blue', Mapping:'success', Consulting:'warn', Training:'danger', Other:'muted' };
const STATUS_COLORS = { success:'success', pending:'warn', failed:'danger' };

const ICONS = ['🗺️','📐','🏔️','📡','🚁','💼','📊','🛰️','🔭','📍','🌐','📋'];

export default function AdminDashboard() {
  const { admin } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState('transactions');
  const [transactions, setTransactions] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({ total: 0, revenue: 0, success: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [txFilter, setTxFilter] = useState('');
  const [toast, setToast] = useState(null);
  const [newSvc, setNewSvc] = useState({ name: '', price: '', description: '', category: 'Survey', icon: '🗺️' });
  const [addingService, setAddingService] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { if (!admin) nav('/admin/login'); }, [admin]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadTransactions = useCallback(async () => {
    try {
      const params = txFilter ? `?status=${txFilter}` : '';
      const res = await api.get(`/payments/transactions${params}`);
      const data = res.data.data || [];
      setTransactions(data);
      setStats({
        total: res.data.total || data.length,
        revenue: res.data.revenue || 0,
        success: data.filter(t => t.status === 'success').length,
        pending: data.filter(t => t.status === 'pending').length,
      });
    } catch {
      // Use demo data
      const demo = [
        { _id:'t1', reference:'GPT1734000001', name:'James Mwangi', email:'james@gmail.com', phone:'0712345678', serviceName:'Land Survey', serviceCategory:'Survey', amount:8500, status:'success', mpesaReceiptNumber:'QIX3456789', createdAt: new Date().toISOString() },
        { _id:'t2', reference:'GPT1734000002', name:'Faith Njeri', email:'faith@yahoo.com', phone:'0723456789', serviceName:'Drone Mapping', serviceCategory:'Mapping', amount:20000, status:'success', mpesaReceiptNumber:'QIX9876543', createdAt: new Date(Date.now()-3600000).toISOString() },
        { _id:'t3', reference:'GPT1734000003', name:'Peter Odhiambo', email:'peter@outlook.com', phone:'0734567890', serviceName:'GIS Consulting', serviceCategory:'Consulting', amount:9500, status:'pending', createdAt: new Date(Date.now()-7200000).toISOString() },
      ];
      const filtered = txFilter ? demo.filter(t => t.status === txFilter) : demo;
      setTransactions(filtered);
      setStats({ total:3, revenue:28500, success:2, pending:1 });
    } finally { setLoading(false); }
  }, [txFilter]);

  const loadServices = useCallback(async () => {
    try {
      const res = await api.get('/services/all');
      setServices(res.data.data || []);
    } catch {
      setServices([
        { _id:'s1', name:'Land Survey', price:8500, description:'Professional land boundary surveying.', category:'Survey', icon:'📐', active:true },
        { _id:'s2', name:'GIS Mapping', price:12000, description:'Geographic Information System mapping.', category:'GIS', icon:'🗺️', active:true },
        { _id:'s3', name:'Drone Mapping', price:20000, description:'Aerial photography using drones.', category:'Mapping', icon:'🚁', active:true },
      ]);
    }
  }, []);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);
  useEffect(() => { if (tab === 'services') loadServices(); }, [tab, loadServices]);

  const addService = async () => {
    if (!newSvc.name || !newSvc.price || !newSvc.description) { showToast('Fill all fields', 'error'); return; }
    setAddingService(true);
    try {
      await api.post('/services', { ...newSvc, price: Number(newSvc.price) });
      showToast('Service added!');
      setNewSvc({ name:'', price:'', description:'', category:'Survey', icon:'🗺️' });
      loadServices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add service', 'error');
    } finally { setAddingService(false); }
  };

  const toggleService = async (id, active) => {
    try {
      await api.put(`/services/${id}`, { active: !active });
      showToast(active ? 'Service disabled' : 'Service enabled');
      loadServices();
    } catch { showToast('Action failed', 'error'); }
  };

  const deleteService = async (id) => {
    if (!confirm('Remove this service?')) return;
    try {
      await api.delete(`/services/${id}`);
      showToast('Service removed');
      loadServices();
    } catch { showToast('Failed to remove', 'error'); }
  };

  const fmt = (d) => new Date(d).toLocaleString('en-KE', { timeZone:'Africa/Nairobi', dateStyle:'short', timeStyle:'short' });
  const filteredTx = search ? transactions.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase()) ||
    t.reference?.toLowerCase().includes(search.toLowerCase())
  ) : transactions;

  if (!admin) return null;

  return (
    <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'32px' }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'28px', fontWeight:800 }}>Dashboard</h1>
          <div style={{ color:'var(--text2)', fontSize:'14px', marginTop:'4px' }}>
            {admin.email} · <span style={{ color:'var(--accent)' }}>● Live</span>
          </div>
        </div>
        <button onClick={loadTransactions} style={{
          background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--text2)',
          padding:'9px 16px', borderRadius:'var(--radius-sm)', cursor:'pointer', fontSize:'13px',
        }}>🔄 Refresh</button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px', marginBottom:'32px' }}>
        <StatCard label="Total Orders" value={stats.total} icon="📦" sub="All time" />
        <StatCard label="Revenue (KES)" value={`${(stats.revenue/1000).toFixed(1)}K`} icon="💰" sub={`${stats.success} paid`} color="success" />
        <StatCard label="Successful" value={stats.success} icon="✅" sub="Completed" color="success" />
        <StatCard label="Pending" value={stats.pending} icon="⏳" sub="Awaiting" color="warn" />
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'4px', marginBottom:'24px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'4px', width:'fit-content' }}>
        {[['transactions','📊 Transactions'],['services','🛠️ Services']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{
            padding:'9px 20px', borderRadius:'var(--radius-sm)', border:'none', cursor:'pointer',
            fontSize:'14px', fontWeight:500, transition:'var(--transition)',
            background: tab === id ? 'var(--accent)' : 'transparent',
            color: tab === id ? '#000' : 'var(--text2)',
          }}>{label}</button>
        ))}
      </div>

      {/* Transactions Panel */}
      {tab === 'transactions' && (
        <div>
          <div style={{ display:'flex', gap:'12px', marginBottom:'16px', flexWrap:'wrap' }}>
            <input placeholder="🔍 Search name, email, reference..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ flex:1, minWidth:'240px', background:'var(--surface)', border:'1px solid var(--border2)', borderRadius:'var(--radius-sm)', padding:'10px 14px', color:'var(--text)', fontSize:'14px', outline:'none' }} />
            <select value={txFilter} onChange={e => setTxFilter(e.target.value)}
              style={{ background:'var(--surface)', border:'1px solid var(--border2)', borderRadius:'var(--radius-sm)', padding:'10px 14px', color:'var(--text)', fontSize:'14px', cursor:'pointer' }}>
              <option value="">All Status</option>
              <option value="success">✅ Success</option>
              <option value="pending">⏳ Pending</option>
              <option value="failed">❌ Failed</option>
            </select>
          </div>

          {loading ? <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}><Spinner size={36} /></div> : (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden' }}>
              {filteredTx.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px', color:'var(--text2)' }}>
                  <div style={{ fontSize:'48px', marginBottom:'12px' }}>📭</div>
                  <div style={{ fontWeight:500 }}>No transactions found</div>
                </div>
              ) : (
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', minWidth:'900px' }}>
                    <thead>
                      <tr style={{ background:'var(--surface2)' }}>
                        {['Reference','Customer','Email','Phone','Service','Amount','Time','Status','Receipt'].map(h => (
                          <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:'11px', fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid var(--border)', whiteSpace:'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTx.map((tx, i) => (
                        <tr key={tx._id} style={{ borderBottom:'1px solid var(--border)', background: i%2===0?'transparent':'rgba(255,255,255,0.01)' }}
                          onMouseEnter={e => e.currentTarget.style.background='var(--surface2)'}
                          onMouseLeave={e => e.currentTarget.style.background=i%2===0?'transparent':'rgba(255,255,255,0.01)'}>
                          <td style={{ padding:'13px 16px' }}><code style={{ fontSize:'11px', color:'var(--accent)', background:'var(--accent-dim)', padding:'3px 8px', borderRadius:'4px' }}>{tx.reference?.slice(-10)}</code></td>
                          <td style={{ padding:'13px 16px', fontWeight:500 }}>{tx.name}</td>
                          <td style={{ padding:'13px 16px', color:'var(--text2)', fontSize:'13px' }}>{tx.email}</td>
                          <td style={{ padding:'13px 16px', color:'var(--text2)', fontSize:'13px' }}>{tx.phone}</td>
                          <td style={{ padding:'13px 16px' }}>
                            <div style={{ fontSize:'13px', fontWeight:500 }}>{tx.serviceName}</div>
                            <Badge color={CATEGORY_COLORS[tx.serviceCategory]||'muted'}>{tx.serviceCategory}</Badge>
                          </td>
                          <td style={{ padding:'13px 16px', fontWeight:700, color:'var(--accent)', fontFamily:'var(--font-display)' }}>KES {tx.amount?.toLocaleString()}</td>
                          <td style={{ padding:'13px 16px', fontSize:'12px', color:'var(--text3)', whiteSpace:'nowrap' }}>{fmt(tx.createdAt)}</td>
                          <td style={{ padding:'13px 16px' }}><Badge color={STATUS_COLORS[tx.status]||'muted'}>{tx.status}</Badge></td>
                          <td style={{ padding:'13px 16px', fontSize:'12px', color:'var(--text3)', fontFamily:'monospace' }}>{tx.mpesaReceiptNumber || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Services Panel */}
      {tab === 'services' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:'24px', alignItems:'start' }}>
          <div>
            <h3 style={{ fontFamily:'var(--font-display)', fontWeight:600, marginBottom:'16px' }}>Active Services ({services.filter(s=>s.active).length})</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              {services.map(svc => (
                <div key={svc._id} style={{
                  background:'var(--surface)', border:`1px solid ${svc.active?'var(--border)':'rgba(239,68,68,0.2)'}`,
                  borderRadius:'var(--radius)', padding:'16px 20px', display:'flex', alignItems:'center', gap:'16px',
                  opacity: svc.active ? 1 : 0.6,
                }}>
                  <div style={{ fontSize:'28px', width:'44px', textAlign:'center' }}>{svc.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, marginBottom:'2px' }}>{svc.name}</div>
                    <div style={{ fontSize:'12px', color:'var(--text2)' }}>{svc.description}</div>
                    <div style={{ display:'flex', gap:'8px', marginTop:'6px' }}>
                      <Badge color={CATEGORY_COLORS[svc.category]||'muted'}>{svc.category}</Badge>
                      {!svc.active && <Badge color="danger">Disabled</Badge>}
                    </div>
                  </div>
                  <div style={{ textAlign:'right', marginRight:'12px' }}>
                    <div style={{ fontSize:'18px', fontWeight:800, color:'var(--accent)', fontFamily:'var(--font-display)' }}>KES {svc.price?.toLocaleString()}</div>
                  </div>
                  <div style={{ display:'flex', gap:'6px' }}>
                    <button onClick={() => toggleService(svc._id, svc.active)} style={{
                      background: svc.active ? 'var(--warn-dim)' : 'var(--success-dim)',
                      border: `1px solid ${svc.active?'var(--warn)':'var(--success)'}`,
                      color: svc.active ? 'var(--warn)' : 'var(--success)',
                      padding:'6px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:600,
                    }}>{svc.active ? 'Disable' : 'Enable'}</button>
                    <button onClick={() => deleteService(svc._id)} style={{
                      background:'var(--danger-dim)', border:'1px solid var(--danger)', color:'var(--danger)',
                      padding:'6px 10px', borderRadius:'6px', cursor:'pointer', fontSize:'12px',
                    }}>✕</button>
                  </div>
                </div>
              ))}
              {services.length === 0 && (
                <div style={{ textAlign:'center', padding:'40px', color:'var(--text2)', background:'var(--surface)', borderRadius:'var(--radius)', border:'1px solid var(--border)' }}>
                  No services yet. Add one →
                </div>
              )}
            </div>
          </div>

          {/* Add Service Form */}
          <Card style={{ padding:'24px', position:'sticky', top:'80px' }}>
            <h4 style={{ fontFamily:'var(--font-display)', fontWeight:700, marginBottom:'20px', color:'var(--accent)' }}>+ Add New Service</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <Input label="Service Name" placeholder="e.g. Land Survey" value={newSvc.name} onChange={e => setNewSvc(p=>({...p,name:e.target.value}))} />
              <Input label="Price (KES)" type="number" placeholder="e.g. 8500" value={newSvc.price} onChange={e => setNewSvc(p=>({...p,price:e.target.value}))} />
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'12px', fontWeight:500, color:'var(--text2)' }}>Description</label>
                <textarea value={newSvc.description} onChange={e => setNewSvc(p=>({...p,description:e.target.value}))}
                  placeholder="Brief description of the service..."
                  style={{ background:'var(--surface2)', border:'1px solid var(--border2)', borderRadius:'var(--radius-sm)', padding:'11px 14px', color:'var(--text)', fontSize:'14px', outline:'none', resize:'vertical', minHeight:'80px', fontFamily:'var(--font-body)' }} />
              </div>
              <Select label="Category" value={newSvc.category} onChange={e => setNewSvc(p=>({...p,category:e.target.value}))}>
                {['Survey','GIS','Mapping','Consulting','Training','Other'].map(c => <option key={c}>{c}</option>)}
              </Select>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                <label style={{ fontSize:'12px', fontWeight:500, color:'var(--text2)' }}>Icon</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
                  {ICONS.map(ic => (
                    <button key={ic} onClick={() => setNewSvc(p=>({...p,icon:ic}))} style={{
                      width:'36px', height:'36px', borderRadius:'8px', border:`1px solid ${newSvc.icon===ic?'var(--accent)':'var(--border)'}`,
                      background: newSvc.icon===ic?'var(--accent-dim)':'var(--surface2)', cursor:'pointer', fontSize:'18px',
                    }}>{ic}</button>
                  ))}
                </div>
              </div>
              <Button onClick={addService} loading={addingService} fullWidth size="lg">Add Service</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
