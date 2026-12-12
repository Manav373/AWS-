import { Doctor, Appointment, Notification, Escalation } from '../types';

export const mockDoctors: Doctor[] = [
  {
    id: 'doc1',
    name: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
    rating: 4.9,
    experience: 15,
    availability: ['Monday', 'Wednesday', 'Friday'],
    image: 'https://i.pravatar.cc/150?img=1'
  },
  {
    id: 'doc2',
    name: 'Dr. Michael Chen',
    specialty: 'Pediatrics',
    rating: 4.8,
    experience: 12,
    availability: ['Tuesday', 'Thursday', 'Saturday'],
    image: 'https://i.pravatar.cc/150?img=2'
  },
  {
    id: 'doc3',
    name: 'Dr. Emily Rodriguez',
    specialty: 'Dermatology',
    rating: 4.7,
    experience: 10,
    availability: ['Monday', 'Tuesday', 'Thursday'],
    image: 'https://i.pravatar.cc/150?img=3'
  },
  {
    id: 'doc4',
    name: 'Dr. James Williams',
    specialty: 'Orthopedics',
    rating: 4.9,
    experience: 18,
    availability: ['Wednesday', 'Friday', 'Saturday'],
    image: 'https://i.pravatar.cc/150?img=4'
  }
];

export const mockAppointments: Appointment[] = [
  {
    id: 'apt1',
    patientId: 'pat1',
    patientName: 'John Doe',
    doctorId: 'doc1',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
    date: '2026-12-15',
    time: '10:00 AM',
    status: 'upcoming',
    reason: 'Regular checkup'
  },
  {
    id: 'apt2',
    patientId: 'pat1',
    patientName: 'John Doe',
    doctorId: 'doc2',
    doctorName: 'Dr. Michael Chen',
    specialty: 'Pediatrics',
    date: '2026-12-20',
    time: '2:00 PM',
    status: 'upcoming',
    reason: 'Child vaccination'
  },
  {
    id: 'apt3',
    patientId: 'pat2',
    patientName: 'Jane Smith',
    doctorId: 'doc3',
    doctorName: 'Dr. Emily Rodriguez',
    specialty: 'Dermatology',
    date: '2026-12-10',
    time: '11:00 AM',
    status: 'completed',
    reason: 'Skin consultation'
  },
  {
    id: 'apt4',
    patientId: 'pat3',
    patientName: 'Robert Brown',
    doctorId: 'doc4',
    doctorName: 'Dr. James Williams',
    specialty: 'Orthopedics',
    date: '2026-12-08',
    time: '3:00 PM',
    status: 'cancelled',
    reason: 'Knee pain assessment'
  },
  {
    id: 'apt5',
    patientId: 'pat4',
    patientName: 'Alice Cooper',
    doctorId: 'doc1',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
    date: '2026-12-16',
    time: '11:30 AM',
    status: 'upcoming',
    reason: 'Follow-up consultation'
  }
];

export const mockNotifications: Notification[] = [
  {
    id: 'not1',
    title: 'Appointment Confirmed',
    message: 'Your appointment with Dr. Sarah Johnson is confirmed for Dec 15, 2026',
    type: 'success',
    timestamp: '2026-12-12T09:00:00Z',
    read: false
  },
  {
    id: 'not2',
    title: 'Reminder',
    message: 'Upcoming appointment tomorrow at 10:00 AM',
    type: 'info',
    timestamp: '2026-12-11T10:00:00Z',
    read: false
  },
  {
    id: 'not3',
    title: 'Lab Results Ready',
    message: 'Your recent lab results are now available',
    type: 'info',
    timestamp: '2026-12-10T14:30:00Z',
    read: true
  }
];

export const mockEscalations: Escalation[] = [
  {
    id: 'esc1',
    title: 'Urgent Medication Request',
    description: 'Patient requires immediate prescription refill',
    priority: 'critical',
    status: 'open',
    createdAt: '2026-12-12T08:30:00Z',
    patientName: 'Sarah Anderson'
  },
  {
    id: 'esc2',
    title: 'Insurance Authorization Needed',
    description: 'Pre-authorization required for upcoming procedure',
    priority: 'high',
    status: 'in-progress',
    createdAt: '2026-12-11T15:00:00Z',
    patientName: 'Michael Thompson'
  },
  {
    id: 'esc3',
    title: 'Appointment Rescheduling Issue',
    description: 'Patient unable to find suitable time slot',
    priority: 'medium',
    status: 'open',
    createdAt: '2026-12-10T12:00:00Z',
    patientName: 'Linda Martinez'
  }
];

export const suggestedQuestions = [
  "Book an appointment with a cardiologist",
  "What are my upcoming appointments?",
  "Find available doctors this week",
  "Reschedule my next appointment",
  "What specialists are available?",
  "Check my appointment history"
];
