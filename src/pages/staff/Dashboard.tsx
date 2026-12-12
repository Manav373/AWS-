import { Card } from '../../components/Card';
import { Calendar, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { mockAppointments, mockEscalations } from '../../data/mockData';

export const StaffDashboard = () => {
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = mockAppointments.filter(apt => apt.date === today);
  const upcomingAppointments = mockAppointments.filter(apt => apt.status === 'upcoming');
  const openEscalations = mockEscalations.filter(esc => esc.status !== 'resolved');

  const stats = [
    { label: 'Total Appointments', value: mockAppointments.length, icon: Calendar, color: 'bg-blue-100 text-blue-600' },
    { label: 'Today\'s Appointments', value: todayAppointments.length, icon: Clock, color: 'bg-green-100 text-green-600' },
    { label: 'Upcoming', value: upcomingAppointments.length, icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
    { label: 'Open Escalations', value: openEscalations.length, icon: AlertCircle, color: 'bg-red-100 text-red-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-teal-500 to-navy-700 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Staff Dashboard</h1>
        <p className="text-white/90">Manage appointments and clinic operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">{stat.label}</p>
                  <p className="text-3xl font-bold text-navy-800 mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold text-navy-800 mb-4 flex items-center gap-2">
            <Clock className="text-teal-500" size={24} />
            Recent Appointments
          </h2>
          <div className="space-y-3">
            {mockAppointments.slice(0, 5).map(apt => (
              <div key={apt.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-navy-800">{apt.patientName}</h4>
                    <p className="text-sm text-gray-600">{apt.doctorName} - {apt.specialty}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(apt.date).toLocaleDateString()} at {apt.time}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    apt.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                    apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-navy-800 mb-4 flex items-center gap-2">
            <AlertCircle className="text-red-500" size={24} />
            Active Escalations
          </h2>
          <div className="space-y-3">
            {mockEscalations.map(esc => (
              <div key={esc.id} className="p-3 bg-gray-50 rounded-lg border-l-4 border-red-500">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-medium text-navy-800 text-sm">{esc.title}</h4>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    esc.priority === 'critical' ? 'bg-red-100 text-red-800' :
                    esc.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    esc.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {esc.priority}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{esc.patientName}</p>
                <p className="text-xs text-gray-500 mt-1">{esc.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-semibold text-navy-800 mb-4">Appointment Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">Completed This Week</p>
            <p className="text-2xl font-bold text-blue-800 mt-1">
              {mockAppointments.filter(apt => apt.status === 'completed').length}
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-600 font-medium">Upcoming This Week</p>
            <p className="text-2xl font-bold text-green-800 mt-1">
              {mockAppointments.filter(apt => apt.status === 'upcoming').length}
            </p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600 font-medium">Cancelled This Week</p>
            <p className="text-2xl font-bold text-red-800 mt-1">
              {mockAppointments.filter(apt => apt.status === 'cancelled').length}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
