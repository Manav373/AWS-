import { useState } from 'react';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Badge } from '../../components/Badge';
import { Search, Filter, Calendar, Clock } from 'lucide-react';
import { mockAppointments } from '../../data/mockData';

export const StaffAppointments = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'patient' | 'doctor'>('date');

  const filteredAppointments = mockAppointments
    .filter(apt => {
      const matchesSearch = 
        apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.specialty.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'patient') return a.patientName.localeCompare(b.patientName);
      return a.doctorName.localeCompare(b.doctorName);
    });

  const getStatusVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' => {
    switch (status) {
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      case 'upcoming': return 'info';
      default: return 'info';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <Card>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search by patient, doctor, or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Status:</span>
              <div className="flex gap-2">
                {(['all', 'upcoming', 'completed', 'cancelled'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium capitalize transition-colors ${
                      statusFilter === status
                        ? 'bg-navy-700 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
              >
                <option value="date">Date</option>
                <option value="patient">Patient Name</option>
                <option value="doctor">Doctor Name</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Patient</th>
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Doctor</th>
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Specialty</th>
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Date & Time</th>
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-navy-800">Reason</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map(apt => (
                <tr key={apt.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-navy-800">{apt.patientName}</td>
                  <td className="py-3 px-4">{apt.doctorName}</td>
                  <td className="py-3 px-4 text-sm">{apt.specialty}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} className="text-gray-500" />
                        {new Date(apt.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <Clock size={14} className="text-gray-500" />
                        {apt.time}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={getStatusVariant(apt.status)}>
                      {apt.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{apt.reason || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAppointments.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Search className="mx-auto mb-4 text-gray-400" size={48} />
              <p>No appointments found matching your criteria</p>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <div className="text-sm text-gray-600">
          Showing {filteredAppointments.length} of {mockAppointments.length} appointments
        </div>
      </Card>
    </div>
  );
};
