export type Session = 'morning' | 'afternoon';

export function AttendanceSession({ value, onChange, disabled = false }: {
  value: Session;
  onChange: (value: Session) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label="Attendance session" className="attendance-session">
      {(['morning', 'afternoon'] as const).map(session => (
        <button type="button" key={session} disabled={disabled} aria-pressed={value === session}
          onClick={() => value !== session && onChange(session)}>
          {session === 'morning' ? 'Morning' : 'Afternoon'}
        </button>
      ))}
    </div>
  );
}
