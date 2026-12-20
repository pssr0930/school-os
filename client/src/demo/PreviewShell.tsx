import { useState } from 'react';
import { ArrowUpRight, FlaskConical, RotateCcw, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { AuthContext, type UserProfile } from '../context/AuthContext';
import { school } from './data';
import { previewPath } from './session';
import './preview.css';

const admin: UserProfile = {
  schoolId: school.id, role: 'admin', userId: 'sample-admin',
  fullName: 'Demo Admin', email: 'admin@example.org', permissions: [],
};

export default function PreviewShell() {
  const [current, setSchool] = useState(() => ({ ...school }));
  const exit = () => window.location.assign('/');
  return (
    <AuthContext.Provider value={{
      user: admin, school: current, isLoading: false, hasPermission: () => true,
      updateSchoolData: changes => setSchool(previous => ({ ...previous, ...changes })),
      refreshSession: async () => setSchool({ ...school }),
      logout: exit, login: async () => false, enterSchoolAsAgent: () => {},
    }}>
      <div className="demo-workspace">
        <div className="demo-strip" role="region" aria-label="Preview controls">
          <strong><FlaskConical size={16} /> Admin preview</strong>
          <span>Sample data only. Refresh to reset. No messages are sent.</span>
          <div>
            <button type="button" aria-label="Reset preview" title="Reset preview"
              onClick={() => {
                if (window.confirm('Restore the original sample data and discard all changes?')) window.location.replace(previewPath);
              }}><RotateCcw size={14} /><span>Reset</span></button>
            <a href="/#book-demo">Book a demo <ArrowUpRight size={14} /></a>
            <button type="button" aria-label="Exit preview" title="Exit preview" onClick={exit}><X size={16} /><span>Exit</span></button>
          </div>
        </div>
        <AppShell />
      </div>
    </AuthContext.Provider>
  );
}
