import React, { useState, useEffect } from 'react';
import { Badge, Card, Spinner } from '../components/UI';
import OrderModal from '../components/OrderModal';
import api from '../utils/api';

const CATEGORY_COLORS = {
  Survey: 'accent', GIS: 'blue', Mapping: 'success',
  Consulting: 'warn', Training: 'danger', Other: 'muted',
};

const DEMO_SERVICES = [
  { _id: 'd1', name: 'Land Survey', price: 8500, description: 'Professional land boundary surveying and demarcation with GPS precision.', category: 'Survey', icon: '📐' },
  { _id: 'd2', name: 'GIS Mapping', price: 12000, description: 'Geographic Information System mapping for land and infrastructure projects.', category: 'GIS', icon: '🗺️' },
  { _id: 'd3', name: 'Topographic Survey', price: 15000, description: 'Detailed contour and elevation mapping for construction planning.', category: 'Survey', icon: '🏔️' },
  { _id: 'd4', name: 'GPS Data Collection', price: 6000, description: 'High-accuracy GPS data acquisition for various applications.', category: 'GIS', icon: '📡' },
  { _id: 'd5', name: 'Drone Mapping', price: 20000, description: 'Aerial photography and photogrammetry using professional drones.', category: 'Mapping', icon: '🚁' },
  { _id: 'd6', name: 'GIS Consulting', price: 9500, description: 'Expert consulting on spatial data infrastructure and GIS systems.', category: 'Consulting', icon: '💼' },
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterCat, setFilterCat] = useState('All');

  useEffect(() => {
    api.get('/services')
      .then(r => setServices(r.data.data?.length ? r.data.data : DEMO_SERVICES))
      .catch(() => setServices(DEMO_SERVICES))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(services.map(s => s.category))];
  const filtered = filterCat === 'All' ? services : services.filter(s => s.category === filterCat);

  const openOrder = (svc) => { setSelected(svc); setModalOpen(true); };

  return (
    <div>
      {/* Hero */}
      <div className="grid-bg" style={{ padding: '80px 32px 64px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,170,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'inline-block', background: 'var(--accent-dim)', border: '1px solid rgba(0,212,170,0.3)',
            borderRadius: '20px', padding: '6px 16px', fontSize: '12px', fontWeight: 600,
            color: 'var(--accent)', letterSpacing: '0.5px', marginBottom: '24px',
          }}>🌍 PROFESSIONAL GEOSPATIAL SERVICES · KENYA</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(36px,6vw,64px)',
            fontWeight: 800, lineHeight: 1.1, marginBottom: '20px', maxWidth: '700px', margin: '0 auto 20px',
          }}>
            Precision Mapping<br />
            <span style={{ color: 'var(--accent)' }}>& Survey Solutions</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: '17px', maxWidth: '520px', margin: '0 auto 36px', lineHeight: 1.7 }}>
            Professional GIS, land surveying, and geospatial services. Order online and pay securely with M-Pesa.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[['🛡️', 'Licensed & Certified'], ['⚡', 'Fast Turnaround'], ['📱', 'M-Pesa Payments']].map(([icon, label]) => (
              <div key={label} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '8px 16px', fontSize: '13px',
                color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: '6px',
              }}>{icon} {label}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Services */}
      <div style={{ padding: '0 32px 64px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)} style={{
              padding: '8px 18px', borderRadius: '20px', border: '1px solid',
              cursor: 'pointer', fontSize: '13px', fontWeight: 500, transition: 'var(--transition)',
              borderColor: filterCat === cat ? 'var(--accent)' : 'var(--border)',
              background: filterCat === cat ? 'var(--accent-dim)' : 'transparent',
              color: filterCat === cat ? 'var(--accent)' : 'var(--text2)',
            }}>{cat}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <Spinner size={40} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {filtered.map((svc, i) => (
              <div key={svc._id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <Card hover style={{ padding: '28px', cursor: 'default', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{
                      width: '52px', height: '52px', borderRadius: '14px',
                      background: 'var(--surface2)', border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px',
                    }}>{svc.icon || '🗺️'}</div>
                    <Badge color={CATEGORY_COLORS[svc.category] || 'muted'}>{svc.category}</Badge>
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '17px', marginBottom: '8px' }}>{svc.name}</h3>
                    <p style={{ fontSize: '14px', color: 'var(--text2)', lineHeight: 1.6 }}>{svc.description}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text3)' }}>Starting from</div>
                      <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent)' }}>
                        KES {svc.price?.toLocaleString()}
                      </div>
                    </div>
                    <button onClick={() => openOrder(svc)} style={{
                      background: 'var(--accent)', color: '#000', border: 'none',
                      padding: '10px 20px', borderRadius: 'var(--radius-sm)',
                      fontWeight: 700, fontSize: '13px', cursor: 'pointer',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={e => e.target.style.background = '#00e8bb'}
                    onMouseLeave={e => e.target.style.background = 'var(--accent)'}
                    >Order Now →</button>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>

      <OrderModal service={selected} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
