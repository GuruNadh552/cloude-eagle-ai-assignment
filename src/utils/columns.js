export const COLUMNS = [
  { key: 'id', label: 'ID', type: 'number', editable: false, width: 70, filterable: false },
  { key: 'name', label: 'Name', type: 'text', editable: true, width: 160, filterable: true },
  { key: 'email', label: 'Email', type: 'text', editable: true, width: 220, filterable: true },
  {
    key: 'department',
    label: 'Department',
    type: 'select',
    editable: true,
    width: 140,
    filterable: true,
    options: ['Engineering', 'Sales', 'Marketing', 'Finance', 'Operations', 'Support', 'Design', 'HR']
  },
  {
    key: 'role',
    label: 'Role',
    type: 'select',
    editable: true,
    width: 150,
    filterable: true,
    options: ['Associate', 'Senior Associate', 'Lead', 'Manager', 'Director', 'VP']
  },
  { key: 'salary', label: 'Salary', type: 'number', editable: true, width: 100, filterable: true },
  { key: 'quantity', label: 'Units Sold', type: 'number', editable: true, width: 110, filterable: true },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    editable: true,
    width: 130,
    filterable: true,
    options: ['active', 'on-leave', 'contractor']
  }
];

export const ROW_HEIGHT = 40;
export const HEADER_HEIGHT = 44;
export const FILTER_ROW_HEIGHT = 40;
export const GUTTER_WIDTH = 28;
export const ACTIONS_WIDTH = 92;

export const TOTAL_ROW_WIDTH =
  GUTTER_WIDTH + ACTIONS_WIDTH + COLUMNS.reduce((sum, c) => sum + c.width, 0); 