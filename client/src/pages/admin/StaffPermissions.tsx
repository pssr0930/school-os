const groups = [
  ['Students', [
    ['students.view', 'View student profiles'],
    ['students.create', 'Enrol students'],
    ['students.edit', 'Edit student details'],
    ['students.manage', 'Manage student records'],
  ]],
  ['Attendance', [
    ['attendance.view', 'View attendance'],
    ['attendance.mark', 'Mark attendance'],
  ]],
  ['Fees', [
    ['fees.view', 'View fees and balances'],
    ['payments.record', 'Record payments'],
    ['fees.manage', 'Manage concessions and dues'],
  ]],
  ['Messages', [
    ['sms.send', 'Send SMS to parents'],
  ]],
] as const;

interface StaffPermissionsProps {
  value: string[];
  onChange: (permissions: string[]) => void;
}

export function StaffPermissions({ value, onChange }: StaffPermissionsProps) {
  return (
    <div className="staff-access">
      {groups.map(([group, options]) => (
        <fieldset key={group}>
          <legend>{group}</legend>
          {options.map(([key, label]) => (
            <label key={key}>
              <input type="checkbox" checked={value.includes(key)}
                onChange={event => onChange(event.target.checked ? [...value, key] : value.filter(k => k !== key))} />
              {label}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
