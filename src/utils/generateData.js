const FIRST_NAMES = [
  'Srinivas', 'Venkatesh', 'Sandeep', 'Mahesh', 'Praveen', 'Karthik',
  'Charan', 'Teja', 'Naveen', 'Nikhil', 'Pavan', 'Raviteja',
  'Harsha', 'Lokesh', 'Uday', 'Chaitanya', 'Varun', 'Tarun',
  'Anusha', 'Keerthi', 'Sravani', 'Deepika', 'Bhavya',
  'Lahari', 'Harika', 'Sindhu', 'Nandini', 'Swathi',
  'Soujanya', 'Manasa', 'Divya'
];
const LAST_NAMES = [
  'Pukkalla', 'Allu', 'Konidela', 'Nandamuri', 'Akkineni',
  'Daggubati', 'Ganta', 'Konduru', 'Chaganti', 'Koppula',
  'Maddala', 'Ponnada', 'Yarlagadda', 'Gorantla', 'Tadikonda',
  'Velagapudi', 'Boppana', 'Kandula', 'Pusapati', 'Mamidala',
  'Chintala', 'Kamineni', 'Yanamala', 'Pendyala', 'Vemuri'
];
const DEPARTMENTS = ['Engineering', 'Sales', 'Marketing', 'Finance', 'Operations', 'Support', 'Design', 'HR'];
const ROLES = ['Associate', 'Senior Associate', 'Lead', 'Manager', 'Director', 'VP'];
const STATUSES = ['active', 'on-leave', 'contractor'];

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateRows(count = 10000, seed = 42) {
  const rand = seededRandom(seed);
  const rows = new Array(count);
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const dept = DEPARTMENTS[Math.floor(rand() * DEPARTMENTS.length)];
    const role = ROLES[Math.floor(rand() * ROLES.length)];
    const status = STATUSES[Math.floor(rand() * STATUSES.length)];
    const salary = Math.round((45000 + rand() * 155000) / 100) * 100;
    const quantity = Math.floor(rand() * 500);
    rows[i] = {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@cloudeagle.ai`,
      department: dept,
      role,
      salary,
      quantity,
      status
    };
  }
  return rows;
}
