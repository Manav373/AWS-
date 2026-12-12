import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Calendar, MessageSquare, Search, Clock, AlertCircle } from 'lucide-react';
import { mockAppointments, mockNotifications } from '../../data/mockData';
import { Appointment, Notification } from '../../types';
import { storage } from '../../utils/storage';

export const PatientDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const stored = storage.get<Appointment[]>(storage.keys.APPOINTMENTS);
    setAppointments(stored || mockAppointments.filter(apt => apt.patientId === 'pat1'));
    
    const storedNotifs = storage.get<Notification[]>(storage.keys.NOTIFICATIONS);
    setNotifications(storedNotifs || mockNotifications);
  }, []);

  const upcomingAppointments = appointments.filter(apt => apt.status === 'upcoming');
  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-navy-700 to-teal-500 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
        <p className="text-white/90">Manage your appointments and health records</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/patient/ai-assistant')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="text-teal-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-navy-800">AI Assistant</h3>
              <p className="text-sm text-gray-600">Get instant help</p>
            </div>
          </div>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/patient/find-doctors')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Search className="text-blue-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-navy-800">Find Doctors</h3>
              <p className="text-sm text-gray-600">Browse specialists</p>
            </div>
          </div>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/patient/appointments')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="text-purple-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-navy-800">My Appointments</h3>
              <p className="text-sm text-gray-600">View schedule</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-navy-800 flex items-center gap-2">
              <Clock className="text-teal-500" size={24} />
              Upcoming Appointments
            </h2>
            <Button size="sm" variant="outline" onClick={() => navigate('/patient/appointments')}>
              View All
            </Button>
          </div>

          {upcomingAppointments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppointments.slice(0, 3).map((apt) => (
                <div key={apt.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-navy-800">{apt.doctorName}</h3>
                      <p className="text-sm text-gray-600">{apt.specialty}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-700">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          {new Date(apt.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {apt.time}
                        </span>
                      </div>
                    </div>
                    <Badge variant="info">Upcoming</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="mx-auto mb-2 text-gray-400" size={48} />
              <p>No upcoming appointments</p>
              <Button size="sm" className="mt-4" onClick={() => navigate('/patient/find-doctors')}>
                Book Appointment
              </Button>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-navy-800 flex items-center gap-2 mb-4">
            <AlertCircle className="text-teal-500" size={24} />
            Notifications
          </h2>

          {unreadNotifications.length > 0 ? (
            <div className="space-y-3">
              {unreadNotifications.slice(0, 5).map((notif) => (
                <div key={notif.id} className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <h4 className="font-medium text-navy-800 text-sm">{notif.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <AlertCircle className="mx-auto mb-2 text-gray-400" size={36} />
              <p className="text-sm">No new notifications</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
