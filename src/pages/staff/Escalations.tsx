import { useState, useEffect } from 'react';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { AlertTriangle, User, Clock } from 'lucide-react';
import { mockEscalations } from '../../data/mockData';
import { Escalation } from '../../types';
import { storage } from '../../utils/storage';

export const StaffEscalations = () => {
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [selectedEsc, setSelectedEsc] = useState<Escalation | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'in-progress' | 'resolved'>('all');

  useEffect(() => {
    // Load escalations from storage (created by AI assistant) and merge with mock data
    const storedEscalations = storage.get<Escalation[]>('clinic_escalations') || [];
    const allEscalations = [...mockEscalations, ...storedEscalations];
    setEscalations(allEscalations);
  }, []);

  const filteredEscalations = filter === 'all' 
    ? escalations 
    : escalations.filter(esc => esc.status === filter);

  const handleResolve = () => {
    if (selectedEsc) {
      setEscalations(prev =>
        prev.map(esc =>
          esc.id === selectedEsc.id ? { ...esc, status: 'resolved' as const } : esc
        )
      );
      setSelectedEsc(null);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getPriorityVariant = (priority: string): 'success' | 'warning' | 'danger' | 'info' => {
    switch (priority) {
      case 'critical': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'warning';
      default: return 'info';
    }
  };

  const getStatusVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' => {
    switch (status) {
      case 'resolved': return 'success';
      case 'in-progress': return 'warning';
      default: return 'danger';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <div className="flex flex-wrap gap-2">
          {(['all', 'open', 'in-progress', 'resolved'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                filter === status
                  ? 'bg-navy-700 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status === 'in-progress' ? 'In Progress' : status}
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-4">
        {filteredEscalations.map(esc => (
          <Card
            key={esc.id}
            className={`border-l-4 ${getPriorityColor(esc.priority)}`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start gap-3 mb-2">
                  <AlertTriangle className="text-red-600 mt-1" size={20} />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-navy-800">{esc.title}</h3>
                      <div className="flex gap-2">
                        <Badge variant={getPriorityVariant(esc.priority)}>
                          {esc.priority}
                        </Badge>
                        <Badge variant={getStatusVariant(esc.status)}>
                          {esc.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{esc.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <User size={14} />
                        {esc.patientName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {new Date(esc.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {esc.status !== 'resolved' && (
                <div className="flex gap-2">
                  {esc.status === 'open' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEscalations(prev =>
                          prev.map(e =>
                            e.id === esc.id ? { ...e, status: 'in-progress' as const } : e
                          )
                        );
                      }}
                    >
                      Start
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedEsc(esc)}
                  >
                    Resolve
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}

        {filteredEscalations.length === 0 && (
          <Card>
            <div className="text-center py-12 text-gray-500">
              <AlertTriangle className="mx-auto mb-4 text-gray-400" size={48} />
              <p>No {filter !== 'all' ? filter : ''} escalations found</p>
            </div>
          </Card>
        )}
      </div>

      <Modal
        isOpen={!!selectedEsc}
        onClose={() => setSelectedEsc(null)}
        title="Resolve Escalation"
      >
        {selectedEsc && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-navy-800 mb-2">{selectedEsc.title}</h3>
              <p className="text-sm text-gray-700 mb-2">{selectedEsc.description}</p>
              <p className="text-sm text-gray-600">Patient: {selectedEsc.patientName}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resolution Notes
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
                rows={4}
                placeholder="Enter resolution details..."
              />
            </div>

            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                This escalation will be marked as resolved (Demo only)
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setSelectedEsc(null)}>
                Cancel
              </Button>
              <Button variant="secondary" className="flex-1" onClick={handleResolve}>
                Mark as Resolved
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
