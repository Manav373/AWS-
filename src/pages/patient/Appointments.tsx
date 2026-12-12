import { useState, useEffect } from 'react';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { Calendar, Clock, XCircle, Edit } from 'lucide-react';
import { mockAppointments } from '../../data/mockData';
import { Appointment } from '../../types';
import { storage } from '../../utils/storage';

export const Appointments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [actionModal, setActionModal] = useState<'reschedule' | 'cancel' | null>(null);

  useEffect(() => {
    const stored = storage.get<Appointment[]>(storage.keys.APPOINTMENTS);
    setAppointments(stored || mockAppointments.filter(apt => apt.patientId === 'pat1'));
  }, []);

  const filteredAppointments = filter === 'all' 
    ? appointments 
    : appointments.filter(apt => apt.status === filter);

  const handleCancel = () => {
    if (selectedApt) {
      const updated = appointments.map(apt => 
        apt.id === selectedApt.id ? { ...apt, status: 'cancelled' as const } : apt
      );
      setAppointments(updated);
      storage.set(storage.keys.APPOINTMENTS, updated);
      setActionModal(null);
      setSelectedApt(null);
    }
  };

  const handleReschedule = () => {
    setActionModal(null);
    setSelectedApt(null);
  };

  const getStatusVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' => {
    switch (status) {
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      case 'upcoming': return 'info';
      default: return 'info';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card>
        <div className="flex flex-wrap gap-2">
          {(['all', 'upcoming', 'completed', 'cancelled'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                filter === status
                  ? 'bg-navy-700 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-4">
        {filteredAppointments.map(apt => (
          <Card key={apt.id}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-navy-800">{apt.doctorName}</h3>
                    <p className="text-sm text-gray-600">{apt.specialty}</p>
                  </div>
                  <Badge variant={getStatusVariant(apt.status)}>
                    {apt.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-700 mt-3">
                  <span className="flex items-center gap-1">
                    <Calendar size={16} />
                    {new Date(apt.date).toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={16} />
                    {apt.time}
                  </span>
                </div>

                {apt.reason && (
                  <p className="text-sm text-gray-600 mt-2">
                    <span className="font-medium">Reason:</span> {apt.reason}
                  </p>
                )}
              </div>

              {apt.status === 'upcoming' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedApt(apt);
                      setActionModal('reschedule');
                    }}
                  >
                    <Edit size={16} className="mr-1" />
                    Reschedule
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setSelectedApt(apt);
                      setActionModal('cancel');
                    }}
                  >
                    <XCircle size={16} className="mr-1" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}

        {filteredAppointments.length === 0 && (
          <Card>
            <div className="text-center py-12 text-gray-500">
              <Calendar className="mx-auto mb-4 text-gray-400" size={48} />
              <p>No {filter !== 'all' ? filter : ''} appointments found</p>
            </div>
          </Card>
        )}
      </div>

      <Modal
        isOpen={actionModal === 'cancel'}
        onClose={() => {
          setActionModal(null);
          setSelectedApt(null);
        }}
        title="Cancel Appointment"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Are you sure you want to cancel your appointment with {selectedApt?.doctorName}?
          </p>
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              This is a demo. No real appointment will be cancelled.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setActionModal(null)}>
              Keep Appointment
            </Button>
            <Button variant="danger" className="flex-1" onClick={handleCancel}>
              Confirm Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={actionModal === 'reschedule'}
        onClose={() => {
          setActionModal(null);
          setSelectedApt(null);
        }}
        title="Reschedule Appointment"
      >
        <div className="space-y-4">
          <p className="text-gray-700 mb-4">
            Reschedule your appointment with {selectedApt?.doctorName}
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Date</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Time</label>
            <div className="grid grid-cols-3 gap-2">
              {['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'].map(time => (
                <button
                  key={time}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:border-navy-700 hover:bg-navy-50 transition-colors text-sm"
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              This is a demo. No real appointment will be rescheduled.
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleReschedule}>
              Confirm Reschedule
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
