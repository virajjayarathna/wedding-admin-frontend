'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { CEREMONY_TYPE_LABELS, type CeremonyType } from '@/lib/types';
import { validateEmail, normalizeEmail, validateSubscriptionRange } from '@/lib/validators';
import PhoneInput, { validatePhoneInput } from '@/components/PhoneInput';
import { DEFAULT_PHONE_COUNTRY_ISO2, toE164, findCountryByIso2, PHONE_COUNTRIES } from '@/lib/phone';

const CEREMONY_OPTIONS: CeremonyType[] = ['WEDDING', 'HOME_COMING'];

interface FormErrors {
  email?: string;
  phone?: string;
  subscriptionEnd?: string;
}

export default function NewAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState({
    email: '', displayName: '', phoneCountry: DEFAULT_PHONE_COUNTRY_ISO2, phoneNational: '', temporaryPassword: '',
    ceremonyType: 'WEDDING' as CeremonyType,
    subscriptionStart: '', subscriptionEnd: '',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  function validate(): FormErrors {
    const next: FormErrors = {};
    const emailResult = validateEmail(form.email);
    if (!emailResult.valid) next.email = emailResult.error;

    const phoneError = validatePhoneInput(form.phoneCountry, form.phoneNational, false);
    if (phoneError) next.phone = phoneError;

    const rangeResult = validateSubscriptionRange(form.subscriptionStart, form.subscriptionEnd);
    if (!rangeResult.valid) next.subscriptionEnd = rangeResult.error;

    return next;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      const country = findCountryByIso2(form.phoneCountry) ?? PHONE_COUNTRIES[0];
      const payload = {
        email: normalizeEmail(form.email),
        displayName: form.displayName,
        phone: form.phoneNational ? toE164(country, form.phoneNational) : undefined,
        temporaryPassword: form.temporaryPassword,
        ceremonyType: form.ceremonyType,
        subscriptionStart: form.subscriptionStart ? new Date(form.subscriptionStart).toISOString() : undefined,
        subscriptionEnd: form.subscriptionEnd ? new Date(form.subscriptionEnd).toISOString() : undefined,
      };
      await api.post('/superadmin/admins', payload);
      toast.success('Admin account created!');
      router.push('/superadmin/admins');
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Link href="/superadmin/admins" className="btn btn-ghost btn-sm" style={{ marginBottom: '16px', paddingLeft: '0' }}>
          <ArrowLeft size={16} /> Back to Admins
        </Link>
        <h1 className="page-title">Create New Admin</h1>
        <p className="page-subtitle">Provision a new wedding couple account</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card">
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px', color: 'var(--color-gold)' }}>Account Details</h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label className="input-label">Display Name *</label>
              <input id="new-admin-name" className="input" value={form.displayName} onChange={e => set('displayName', e.target.value)} required />
            </div>
            <div>
              <label className="input-label">Email Address *</label>
              <input
                id="new-admin-email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={form.email}
                onChange={e => { set('email', e.target.value); if (errors.email) setErrors(err => ({ ...err, email: undefined })); }}
                onBlur={() => { const r = validateEmail(form.email); setErrors(err => ({ ...err, email: r.valid ? undefined : r.error })); }}
                required
              />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>
            <div>
              <label className="input-label">Phone Number</label>
              <PhoneInput
                iso2={form.phoneCountry}
                national={form.phoneNational}
                onChange={(iso2, national) => {
                  setForm(f => ({ ...f, phoneCountry: iso2, phoneNational: national }));
                  if (errors.phone) setErrors(err => ({ ...err, phone: undefined }));
                }}
                error={errors.phone}
              />
            </div>
            <div>
              <label className="input-label">Temporary Password * (min. 8 characters)</label>
              <input id="new-admin-password" type="text" className="input" value={form.temporaryPassword} onChange={e => set('temporaryPassword', e.target.value)} required minLength={8} />
            </div>
            <div>
              <label className="input-label">Ceremony Type *</label>
              <select id="new-admin-ceremony-type" className="input" value={form.ceremonyType} onChange={e => setForm(f => ({ ...f, ceremonyType: e.target.value as CeremonyType }))}>
                {CEREMONY_OPTIONS.map(c => <option key={c} value={c}>{CEREMONY_TYPE_LABELS[c]}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px', color: 'var(--color-gold)' }}>Subscription</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="input-label">Start Date</label>
              <input
                id="new-admin-sub-start"
                type="date"
                className="input"
                value={form.subscriptionStart}
                onChange={e => {
                  set('subscriptionStart', e.target.value);
                  if (errors.subscriptionEnd) setErrors(err => ({ ...err, subscriptionEnd: undefined }));
                }}
              />
            </div>
            <div>
              <label className="input-label">End Date</label>
              <input
                id="new-admin-sub-end"
                type="date"
                className={`input ${errors.subscriptionEnd ? 'input-error' : ''}`}
                min={form.subscriptionStart || undefined}
                value={form.subscriptionEnd}
                onChange={e => {
                  set('subscriptionEnd', e.target.value);
                  if (errors.subscriptionEnd) setErrors(err => ({ ...err, subscriptionEnd: undefined }));
                }}
              />
              {errors.subscriptionEnd && <p className="error-text">{errors.subscriptionEnd}</p>}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button id="create-admin-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Creating…' : 'Create Admin Account'}
          </button>
          <Link href="/superadmin/admins" className="btn btn-secondary btn-lg">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
