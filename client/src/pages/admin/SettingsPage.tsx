import React, { useState, useEffect } from 'react';
import './school-forms.css';
import api from '../../services/api';
import { Save, Upload, Image, School, Palette, Sun, Moon, Clock, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DEFAULT_DARK_ACCENT, TENANT_ACCENT_PRESETS } from '../../theme/tokens';

export const SettingsPage: React.FC = () => {
  const { school, updateSchoolData, refreshSession } = useAuth();
  const { isLight, toggleTheme, tenantAccentId, setTenantAccent } = useTheme();
  const [formData, setFormData] = useState({
    name: school?.name || '',
    schoolCode: school?.schoolCode || '',
    address: school?.address || '',
    city: school?.city || '',
    state: school?.state || '',
    phone: school?.phone || '',
    email: school?.email || '',
    attendanceCutoffTime: school?.attendanceCutoffTime || '10:30',
    attendanceSmsEnabled: school?.attendanceSmsEnabled ?? true,
    defaultCurrency: school?.defaultCurrency || 'INR',
    registrationPrefix: 'REG',
    logoUrl: school?.logoUrl || school?.logo_url || ''
  });

  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/schools/current').then(res => {
      if (!active) return;
      if (res.data.success && res.data.school) {
        const s = res.data.school;
        setFormData(prev => ({
          ...prev,
          name: s.name || prev.name,
          schoolCode: s.schoolCode || s.school_code || prev.schoolCode,
          address: s.address !== undefined ? s.address : prev.address,
          city: s.city !== undefined ? s.city : prev.city,
          state: s.state !== undefined ? s.state : prev.state,
          phone: s.phone !== undefined ? s.phone : prev.phone,
          email: s.email !== undefined ? s.email : prev.email,
          attendanceCutoffTime: s.attendanceCutoffTime || prev.attendanceCutoffTime,
          attendanceSmsEnabled: s.attendanceSmsEnabled ?? prev.attendanceSmsEnabled,
          logoUrl: s.logoUrl ?? s.logo_url ?? prev.logoUrl
        }));
      }
    }).catch(() => {
      if (active) setError('Couldn’t load the latest school details. Refresh before editing.');
    });
    return () => { active = false; };
  }, []);

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      e.target.value = '';
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setError('');
    setSaveSuccess('');
    setIsSaving(true);
    try {
      const res = await api.patch('/schools/current', formData);
      if (!res.data.success) throw new Error(res.data.message);
      updateSchoolData(res.data.school);
      await refreshSession();
      setSaveSuccess('School settings saved.');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Couldn’t save school settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const fields = [
    ['name', 'School name', 'text'], ['schoolCode', 'School code', 'text'],
    ['address', 'Street address', 'text'], ['city', 'City', 'text'], ['state', 'State', 'text'],
    ['phone', 'Phone', 'tel'], ['email', 'Email', 'email']
  ] as const;

  return (
    <form className="school-form school-settings" onSubmit={handleSubmit} onChange={() => setSaveSuccess('')}>
      <header>
        <h1>School <em>settings</em></h1>
      </header>
      <div className="school-columns">
        <div className="school-stack">
          <section>
            <h2><School />School details</h2>
            <div className="school-fields">
              {fields.map(([key, label, type]) => (
                <label key={key} className={key === 'address' ? 'field-wide' : ''}>
                  {label}
                  <input name={key} type={type} required value={formData[key] ?? ''}
                    onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
                </label>
              ))}
            </div>
          </section>
          <section>
            <h2><Clock />Attendance &amp; SMS</h2>
            <div className="school-fields">
              <label>Daily cutoff
                <input name="attendanceCutoffTime" type="time" required value={formData.attendanceCutoffTime}
                  onChange={e => setFormData({ ...formData, attendanceCutoffTime: e.target.value })} />
              </label>
              <label>Automatic absence SMS
                <span className="sms-switch">
                  <input type="checkbox" role="switch" checked={formData.attendanceSmsEnabled}
                    onChange={e => setFormData({ ...formData, attendanceSmsEnabled: e.target.checked })} />
                  {formData.attendanceSmsEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>
            <p>When enabled, parents of absent or unmarked students get an SMS after the cutoff.</p>
          </section>
        </div>
        <div className="school-stack">
          <section>
            <h2><Image />School logo</h2>
            <div className="school-identity">
              {formData.logoUrl ? <img src={formData.logoUrl} alt="School logo" /> : <School />}
              <div><strong>{formData.name || 'School name'}</strong>
                <span>{[formData.city, formData.state].filter(Boolean).join(', ')}</span>
              </div>
            </div>
            <div className="logo-buttons">
              <label className="form-secondary">
                <Upload size={15} />{formData.logoUrl ? 'Replace logo' : 'Upload logo'}
                <input className="sr-only" type="file" accept="image/*" onChange={handleLogoFileUpload} />
              </label>
              {formData.logoUrl && <button type="button" onClick={() => {
                setFormData({ ...formData, logoUrl: '' });
                setSaveSuccess('');
              }}>Remove</button>}
            </div>
            <div className="school-fields">
              <label className="field-wide">Logo URL
                <input type="url" name="logoUrl" placeholder={formData.logoUrl.startsWith('data:') ? 'Using uploaded file' : 'https://'}
                  value={formData.logoUrl.startsWith('data:') ? '' : formData.logoUrl}
                  onChange={e => setFormData({ ...formData, logoUrl: e.target.value })} />
              </label>
            </div>
          </section>
          <section>
            <h2><Palette />Appearance</h2>
            <div className="theme-choice" role="group" aria-label="Portal theme">
              <button type="button" aria-pressed={isLight} onClick={() => !isLight && toggleTheme()}><Sun size={16} />Light</button>
              <button type="button" aria-pressed={!isLight} onClick={() => isLight && toggleTheme()}><Moon size={16} />Dark</button>
            </div>
            <div className="accent-name">Accent colour
              <span>{TENANT_ACCENT_PRESETS.find(p => p.id === tenantAccentId)?.name.replace(' (Default)', '')}</span>
            </div>
            <div className="school-swatches" role="group" aria-label="Accent colour">
              {TENANT_ACCENT_PRESETS.map(preset => (
                <button key={preset.id} type="button" aria-label={preset.name} title={preset.name}
                  aria-pressed={tenantAccentId === preset.id}
                  onClick={() => setTenantAccent(preset.id, school?.id || formData.schoolCode)}>
                  <span style={{ backgroundColor: preset.id === 'default' && !isLight ? DEFAULT_DARK_ACCENT : preset.hex }}>
                    {tenantAccentId === preset.id && <Check size={15} strokeWidth={3} />}
                  </span>
                </button>
              ))}
            </div>
            <p>Appearance changes apply immediately on this device.</p>
          </section>
        </div>
      </div>
      <footer className="school-actions">
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-buttons">
          {saveSuccess && <span role="status">{saveSuccess}</span>}
          <button className="form-submit" type="submit" disabled={isSaving}>
            <Save size={16} />{isSaving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </footer>
    </form>
  );
};

export default SettingsPage;
