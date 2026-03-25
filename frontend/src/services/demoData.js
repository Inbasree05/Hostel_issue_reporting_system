// Demo data for the hostel management system
export const demoIssues = [
  {
    _id: '1',
    title: 'Leaking faucet in Room 201',
    description: 'The faucet in the bathroom of Room 201 has been leaking continuously for the past 3 days. Water is dripping constantly and causing water wastage.',
    category: 'maintenance',
    priority: 'medium',
    status: 'pending',
    hostelId: 'hostel1',
    reportedBy: 'student1',
    assignedTo: null,
    department: 'maintenance',
    comments: [
      {
        userId: { name: 'John Student' },
        text: 'This issue needs urgent attention as it\'s causing water wastage.',
        createdAt: new Date('2024-01-15')
      }
    ],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    _id: '2',
    title: 'Broken AC in Study Room',
    description: 'The air conditioning unit in the main study room is not working. Students are finding it difficult to study in the heat.',
    category: 'utilities',
    priority: 'high',
    status: 'in-progress',
    hostelId: 'hostel1',
    reportedBy: 'student2',
    assignedTo: 'caretaker1',
    department: 'electrical',
    comments: [
      {
        userId: { name: 'Mike Student' },
        text: 'The AC stopped working yesterday morning.',
        createdAt: new Date('2024-01-14')
      },
      {
        userId: { name: 'Mownishaa Caretaker' },
        text: 'I have checked the unit and ordered the replacement parts. Should be fixed by tomorrow.',
        createdAt: new Date('2024-01-15')
      }
    ],
    createdAt: new Date('2024-01-14'),
    updatedAt: new Date('2024-01-15')
  },
  {
    _id: '3',
    title: 'Mess Hall Cleaning Issue',
    description: 'The mess hall tables are not being cleaned properly after meals. There are food stains and leftover food on multiple tables.',
    category: 'cleanliness',
    priority: 'medium',
    status: 'resolved',
    hostelId: 'hostel2',
    reportedBy: 'student3',
    assignedTo: 'caretaker2',
    department: 'housekeeping',
    comments: [
      {
        userId: { name: 'Sarah Student' },
        text: 'This has been happening for a week now.',
        createdAt: new Date('2024-01-13')
      },
      {
        userId: { name: 'Sai Caretaker' },
        text: 'I have spoken with the cleaning staff. This will be resolved immediately.',
        createdAt: new Date('2024-01-13')
      }
    ],
    createdAt: new Date('2024-01-13'),
    updatedAt: new Date('2024-01-13')
  },
  {
    _id: '4',
    title: 'Faulty Electrical Socket in Room 105',
    description: 'One of the electrical sockets in Room 105 is sparking when devices are plugged in. This is a safety hazard.',
    category: 'safety',
    priority: 'high',
    status: 'assigned',
    hostelId: 'hostel3',
    reportedBy: 'student4',
    assignedTo: 'caretaker3',
    department: 'electrical',
    comments: [
      {
        userId: { name: 'Emily Student' },
        text: 'I noticed sparks coming from the socket near my study desk.',
        createdAt: new Date('2024-01-16')
      },
      {
        userId: { name: 'Mowni Caretaker' },
        text: 'This is urgent. I will have an electrician check this today.',
        createdAt: new Date('2024-01-16')
      }
    ],
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  },
  {
    _id: '5',
    title: 'WiFi Connection Issues',
    description: 'WiFi connectivity is very poor in the west wing of the hostel. Students are unable to attend online classes properly.',
    category: 'utilities',
    priority: 'medium',
    status: 'pending',
    hostelId: 'hostel2',
    reportedBy: 'student5',
    assignedTo: null,
    department: 'it',
    comments: [
      {
        userId: { name: 'David Student' },
        text: 'The connection keeps disconnecting every few minutes.',
        createdAt: new Date('2024-01-16')
      }
    ],
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  }
];

export const demoHostels = [
  {
    _id: 'hostel1',
    name: 'Kongu Men\'s Hostel',
    capacity: 200,
    currentOccupancy: 186,
    caretakerId: 'caretaker1',
    facilities: ['WiFi', 'Mess Hall', 'Study Room', 'Gym', 'Laundry'],
    address: 'Kongu Engineering College Campus, Perundurai',
    students: ['student1', 'student2']
  },
  {
    _id: 'hostel2',
    name: 'Kongu Women\'s Hostel',
    capacity: 150,
    currentOccupancy: 142,
    caretakerId: 'caretaker2',
    facilities: ['WiFi', 'Mess Hall', 'Library', 'Sports Ground'],
    address: 'Kongu Engineering College Campus, Perundurai',
    students: ['student3', 'student5']
  },
  {
    _id: 'hostel3',
    name: 'Kongu PG Hostel',
    capacity: 100,
    currentOccupancy: 85,
    caretakerId: 'caretaker3',
    facilities: ['WiFi', 'Mess Hall', 'Recreation Room', 'Kitchen'],
    address: 'Kongu Engineering College Campus, Perundurai',
    students: ['student4']
  }
];

export const demoUsers = [
  {
    _id: 'admin1',
    name: 'Admin Inba',
    email: 'inbasrees.23it@kongu.edu',
    password: '1234',
    role: 'admin',
    isActive: true
  },
  {
    _id: 'caretaker1',
    name: 'Mownishaa Caretaker',
    email: 'mownishaa@kongu.edu',
    password: '1234',
    role: 'caretaker',
    hostelId: 'hostel1',
    isActive: true
  },
  {
    _id: 'caretaker2',
    name: 'Sai Caretaker',
    email: 'sai@kongu.edu',
    password: '1234',
    role: 'caretaker',
    hostelId: 'hostel2',
    isActive: true
  },
  {
    _id: 'caretaker3',
    name: 'Mowni Caretaker',
    email: 'mowni@kongu.edu',
    password: '1234',
    role: 'caretaker',
    hostelId: 'hostel3',
    isActive: true
  },
  {
    _id: 'student1',
    name: 'John Student',
    email: 'john@kongu.edu',
    password: '1234',
    role: 'student',
    hostelId: 'hostel1',
    roomNumber: '201',
    isActive: true
  },
  {
    _id: 'student2',
    name: 'Mike Student',
    email: 'mike@kongu.edu',
    password: '1234',
    role: 'student',
    hostelId: 'hostel1',
    roomNumber: '105',
    isActive: true
  },
  {
    _id: 'student3',
    name: 'Sarah Student',
    email: 'sarah@kongu.edu',
    password: '1234',
    role: 'student',
    hostelId: 'hostel2',
    roomNumber: '301',
    isActive: true
  },
  {
    _id: 'student4',
    name: 'Emily Student',
    email: 'emily@kongu.edu',
    password: '1234',
    role: 'student',
    hostelId: 'hostel3',
    roomNumber: '205',
    isActive: true
  },
  {
    _id: 'student5',
    name: 'David Student',
    email: 'david@kongu.edu',
    password: '1234',
    role: 'student',
    hostelId: 'hostel2',
    roomNumber: '402',
    isActive: true
  }
];

// Departments for issue assignment
export const departments = [
  { id: 'maintenance', name: 'Maintenance Department' },
  { id: 'electrical', name: 'Electrical Department' },
  { id: 'housekeeping', name: 'Housekeeping Department' },
  { id: 'it', name: 'IT Department' },
  { id: 'security', name: 'Security Department' },
  { id: 'medical', name: 'Medical Department' }
];

// Helper function to authenticate users
export const authenticateUser = (email, password, role) => {
  const user = demoUsers.find(u => 
    u.email === email && 
    u.password === password && 
    u.role === role
  );
  
  if (!user) return null;
  
  // For students, validate email domain
  if (role === 'student' && !email.endsWith('@kongu.edu')) {
    return null;
  }
  
  return user;
};

// Helper function to get demo data based on user role
export const getDemoIssues = (userRole, userId, userHostelId) => {
  if (userRole === 'student') {
    // Return only issues reported by this student
    return demoIssues.filter(issue => issue.reportedBy === userId);
  }
  
  if (userRole === 'caretaker') {
    // Return only issues for their hostel
    return demoIssues.filter(issue => issue.hostelId === userHostelId);
  }
  
  // For admin, return all issues
  return demoIssues;
};

// Helper function to get user hostel
export const getUserHostel = (userId) => {
  const user = demoUsers.find(u => u._id === userId);
  if (!user || !user.hostelId) return null;
  return demoHostels.find(h => h._id === user.hostelId);
};

// Helper function to get students in a hostel
export const getStudentsInHostel = (hostelId) => {
  return demoUsers.filter(u => u.role === 'student' && u.hostelId === hostelId);
};

// Helper function to get issues by department
export const getIssuesByDepartment = (department) => {
  return demoIssues.filter(issue => issue.department === department);
};
