import React, { useState } from 'react';
import { Modal, Button, Input, Spinner } from './UI';
import api from '../utils/api';

const STEPS = { FORM: 'form', PROCESSING: 'processing', SUCCESS: 'success', FAILED: 'failed' };

export default function OrderModal({ service, open, onClose }) {
  const [step, setStep] = useState(STEPS.FORM);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [pollCount, setPollCount] = useState(0);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.match(/^(07|01|\+?254)\d{8,9}$/)) e.phone = 'Valid M-Pesa number required (07XXXXXXXX)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const pollStatus = async (reference, attempt = 0) => {
    if (attempt > 20) {
      setStep(STEPS.FAILED);
      setResult({ reason: 'Timed out waiting for payment confirmation.' });
      return;
    }
    try {
      const res = await api.get(`/payments/status/${reference}`);
      const { status, receipt } = res.data;
      if (status === 'success') {
        setResult({ reference, receipt });
        setStep(STEPS.SUCCESS);
      } else if (status === 'failed') {
        setResult({ reason: 'Payment declined or cancelled.' });
        setStep(STEPS.FAILED);
      } else {
        setPollCount(attempt + 1);
        setTimeout(() => pollStatus(reference, attempt + 1), 3000);
      }
    } catch {
      setTimeout(() => pollStatus(reference, attempt + 1), 3000);
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setStep(STEPS.PROCESSING);
    try {
      const res = await api.post('/payments/initiate', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        serviceId: service._id,
      });
      if (res.data.success) {
        pollStatus(res.data.reference);
      } else {
        setResult({ reason: res.data.message || 'Payment failed.' });
        setStep(STEPS.FAILED);
      }
    } catch (err) {
      setResult({ reason: err.response?.data?.message || 'Connection error. Try again.' });
      setStep(STEPS.FAILED);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => { setStep(STEPS.FORM); setForm({ name: '', email: '', phone: '' }); setErrors({}); setResult(null); }, 300);
  };

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  if (!service) return null;

  return (
    <Modal open={open} onClose={step === STEPS.PROCESSING ? null : handleClose} title={
      step === STEPS.SUCCESS ? 'Payment Complete' :
      step === STEPS.FAILED ? 'Payment Failed' :
      step === STEPS.PROCESSING ? 'Processing Payment' :
      `Order: ${service.name}`
    }>
      {step === STEPS.FORM && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            background: 'var(--surface2)', borderRadius: 'var(--radius)', padding: '16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            border: '1px solid var(--border)',
          }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '2px' }}>{service.category}</div>
              <div style={{ fontWeight: 600 }}>{service.name}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--text3)' }}>Total</div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                KES {service.price?.toLocaleString()}
              </div>
            </div>
          </div>

          <Input label="Full Name" placeholder="John Kamau" icon="👤" value={form.name} onChange={set('name')} error={errors.name} />
          <Input label="Email Address" type="email" placeholder="john@example.com" icon="✉️" value={form.email} onChange={set('email')} error={errors.email} />
          <Input label="M-Pesa Phone Number" type="tel" placeholder="0712345678" icon="📱" value={form.phone} onChange={set('phone')} error={errors.phone} />

          <div style={{
            background: 'rgba(0,212,170,0.08)', border: '1px solid rgba(0,212,170,0.2)',
            borderRadius: 'var(--radius-sm)', padding: '12px 14px',
            fontSize: '13px', color: 'var(--accent)', display: 'flex', gap: '8px', alignItems: 'flex-start',
          }}>
            <span>📲</span>
            <span>An M-Pesa STK push will be sent to your phone. Enter your PIN to confirm payment of <strong>KES {service.price?.toLocaleString()}</strong>.</span>
          </div>

          <Button onClick={handleSubmit} fullWidth size="lg">
            Pay KES {service.price?.toLocaleString()} via M-Pesa
          </Button>
        </div>
      )}

      {step === STEPS.PROCESSING && (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
            <Spinner size={48} />
          </div>
          <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>Check Your Phone</h4>
          <p style={{ color: 'var(--text2)', fontSize: '14px', lineHeight: 1.6 }}>
            An M-Pesa prompt has been sent to <strong style={{ color: 'var(--text)' }}>{form.phone}</strong>.<br />
            Enter your PIN to complete payment.
          </p>
          <div style={{ marginTop: '20px', fontSize: '13px', color: 'var(--text3)' }}>
            Waiting for confirmation{'.'.repeat((pollCount % 3) + 1)}
          </div>
        </div>
      )}

      {step === STEPS.SUCCESS && (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px', animation: 'successBounce 0.5s ease' }}>✅</div>
          <h4 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--success)', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
            Payment Successful!
          </h4>
          <p style={{ color: 'var(--text2)', fontSize: '14px', marginBottom: '20px' }}>
            Your order for <strong style={{ color: 'var(--text)' }}>{service.name}</strong> has been confirmed.
          </p>
          <div style={{ background: 'var(--surface2)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'grid', gap: '10px' }}>
              {[
                ['Reference', result?.reference],
                ['M-Pesa Receipt', result?.receipt || 'Pending'],
                ['Amount', `KES ${service.price?.toLocaleString()}`],
                ['Email', form.email],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text2)' }}>{l}</span>
                  <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          <Button onClick={handleClose} fullWidth variant="secondary">Done</Button>
        </div>
      )}

      {step === STEPS.FAILED && (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>❌</div>
          <h4 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--danger)', marginBottom: '8px' }}>Payment Failed</h4>
          <p style={{ color: 'var(--text2)', fontSize: '14px', marginBottom: '20px' }}>{result?.reason}</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button onClick={() => setStep(STEPS.FORM)} fullWidth variant="secondary">Try Again</Button>
            <Button onClick={handleClose} fullWidth variant="ghost">Cancel</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
