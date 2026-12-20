// The public preview is entirely local. These records never enter a school's workspace.
export const students = [
  { name: 'Ananya Rao', registration: 'VY-1042', attendance: 'Present', paid: 12000, message: 'Payment receipt' },
  { name: 'Kabir Shah', registration: 'VY-1043', attendance: 'Present', paid: 6000, message: 'Meeting reminder' },
  { name: 'Meera Reddy', registration: 'VY-1044', attendance: 'Absent', paid: 12000, message: 'Absence alert' },
  { name: 'Rohan Kumar', registration: 'VY-1045', attendance: 'Present', paid: 8000, message: 'School circular' },
];


export const original = students.map(student => student.attendance);
export const amount = (value: number) => '₹' + value.toLocaleString('en-IN');
export const paid = students.reduce((total, student) => total + student.paid, 0);
export const termFee = 12000;
export const initials = (name: string) => name.split(' ').map(part => part[0]).join('');


export const totalFees = students.length * termFee;
export const sampleSchool = 'Marigold Grove School';
export const attendanceCount = (statuses: string[]) => statuses.filter(value => value !== 'Absent').length;

export interface PreviewProps {
  school: string;
  attendance: string[];
  markAttendance: (index: number, value: string) => void;
}
