import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck, UserPlus, UserRound } from 'lucide-react';
import api from '../../services/api';
import { inPreview } from '../../demo/session';
import { StaffPermissions } from './StaffPermissions';
import './school-forms.css';

export function NewStaffPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [role, setRole] = useState('teacher');
  const [permissions, setPermissions] = useState(['students.view', 'attendance.view', 'attendance.mark']);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const { data } = await api.post('/staff', { ...fields, role, permissions });
      if (!data.success) throw new Error(data.message);
      navigate('/admin/staff', { replace: true });
    } catch (err: any) {
      const result = err.response?.data;
      const details = Array.isArray(result?.errors)
        ? result.errors.map((e: { message: string }) => e.message).join(' ') : '';
      setError(details || result?.message || err.message || 'Couldn’t create this staff account.');
      setSaving(false);
    }
  }

  return (
    <form className="school-form staff-entry" onSubmit={submit}>
      <header>
        <div className="form-title">
          <Link className="form-back" to="/admin/staff" aria-label="Back to staff"><ArrowLeft size={18} /></Link>
          <h1>Add staff member</h1>
        </div>
      </header>

      <div className="school-columns">
        <div className="school-stack">
          <section>
            <h2><UserRound />Staff details</h2>
            <fieldset className="role-pick">
              <legend>Role</legend>
              {['teacher','staff'].map(value => (
                <label key={value}>
                  <input type="radio" name="role" value={value} checked={role === value}
                    onChange={() => setRole(value)} />
                  {value === 'teacher' ? 'Teacher' : 'Other staff'}
                </label>
              ))}
            </fieldset>
            <div className="school-fields">
              <label>Full name *
                <input name="fullName" required minLength={2} placeholder="e.g. Ramesh Kumar" />
              </label>
              <label>Phone
                <input name="phone" type="tel" placeholder="Mobile number" />
              </label>
              <label>Designation
                <input name="designation" placeholder={role === 'teacher' ? 'e.g. Science teacher' : 'e.g. Accountant'} />
              </label>
              <label>Employee ID
                <input name="employeeId" placeholder="e.g. EMP-104" />
              </label>
            </div>
          </section>
          <section>
            <h2><KeyRound />Login details</h2>
            <div className="school-fields">
              <label>Staff ID or username *
                <input name="email" required minLength={2} autoComplete="off" spellCheck={false} placeholder="e.g. RK104" />
              </label>
              <div>
                <label htmlFor="staff-password">Password *</label>
                <div className="staff-password">
                  <input id="staff-password" name="password" required minLength={4} type={visible ? 'text' : 'password'}
                    autoComplete="new-password" placeholder={inPreview ? 'Use a sample password' : 'At least 4 characters'} />
                  <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
                    {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
        <section>
          <h2><ShieldCheck />Permissions <small>{permissions.length} selected</small></h2>
          <StaffPermissions value={permissions} onChange={setPermissions} />
        </section>
      </div>
      <footer className="school-actions">
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-buttons">
          <Link to="/admin/staff" className="form-secondary">Cancel</Link>
          <button type="submit" className="form-submit" disabled={saving}>
            <UserPlus size={16} />{saving ? 'Creating…' : 'Create account'}
          </button>
        </div>
      </footer>
    </form>
  );
}
export default NewStaffPage;
