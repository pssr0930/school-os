import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, LoaderCircle } from 'lucide-react';
import { isAxiosError } from 'axios';
import api from '../../services/api';

export function DemoRequest({ school }: { school: string }) {
  const [organization, setOrganization] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const read = (name: string) => String(fields.get(name) ?? '').trim();
    const phone = read('phone').replace(/[\s()-]/g, '');

    if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(phone)) {
      setError('Please enter a 10-digit Indian mobile number.');
      form.querySelector<HTMLInputElement>('[name="phone"]')?.focus();
      return;
    }

    setPending(true);
    setError('');
    try {
      const { data } = await api.post('/enquiries', {
        fullName: read('fullName'),
        organization: read('organization'),
        phone,
        email: read('email'),
        enquiryType: 'School OS',
        description: `Vidyut demo request for ${read('organization')}.`,
        website: read('website'),
      });
      if (!data?.success || !data.data?.enquiryId) {
        setError('We couldn’t confirm your request. Please try again.');
        return;
      }
      setConfirmation(`Our team will contact you to arrange a walkthrough. Your reference is ${data.data.enquiryId}.`);
    } catch (err) {
      const response = isAxiosError(err) ? err.response : undefined;
      if (response?.status === 409) {
        setConfirmation('We already have your request. Our team will contact you to arrange a walkthrough.');
      } else {
        setError(response?.data?.message || 'We couldn’t send your request. Please check your connection and try again.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="vh-invite">
      <div className="vh-label">Book a demo</div>
      <h2 id="vh-demo-title">See Vidyut <em>in action.</em></h2>
      {confirmation ? (
        <div role="status" className="vh-confirmed">
          <CheckCircle2 size={30} />
          <h3>Request received</h3>
          <p>{confirmation}</p>
        </div>
      ) : (
        <>
          <p>Tell us about your school. We’ll get in touch to arrange a personal walkthrough.</p>
          <form className="vh-request" onSubmit={submit} aria-busy={pending}>
            <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
            <label>Your name
              <input name="fullName" autoComplete="name" required minLength={2} maxLength={120}
                pattern=".*\S.*\S.*" title="Enter at least two characters" placeholder="Full name" />
            </label>
            <label>School name
              <input name="organization" value={organization ?? school} onChange={e => setOrganization(e.target.value)} autoComplete="organization" required minLength={2} maxLength={160}
                pattern=".*\S.*\S.*" title="Enter your school name" placeholder="Name of your school" />
            </label>
            <label>Mobile number
              <input name="phone" type="tel" autoComplete="tel" required maxLength={25}
                placeholder="+91  98765 43210" onChange={() => setError('')} />
            </label>
            <label>Email address
              <input name="email" type="email" autoComplete="email" required maxLength={160}
                placeholder="you@school.edu" />
            </label>
            {error && <p className="vh-error" role="alert">{error}</p>}
            <button type="submit" className="vh-demo" disabled={pending}>
              {pending ? <>Sending… <LoaderCircle size={19} /></> : <>Request a demo <ArrowRight size={19} /></>}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
