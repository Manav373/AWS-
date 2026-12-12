import { useState, useEffect } from 'react';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Bell, CheckCircle, AlertCircle, Info, XCircle } from 'lucide-react';
import { mockNotifications } from '../../data/mockData';
import { Notification } from '../../types';

export const StaffNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    setNotifications([...mockNotifications, 
      {
        id: 'not4',
        title: 'New Appointment Booked',
        message: 'Alice Cooper scheduled with Dr. Sarah Johnson for Dec 16',
        type: 'success',
        timestamp: '2026-12-12T11:00:00Z',
        read: false
      },
      {
        id: 'not5',
        title: 'Appointment Cancelled',
        message: 'Robert Brown cancelled his appointment with Dr. James Williams',
        type: 'warning',
        timestamp: '2026-12-12T10:30:00Z',
        read: false
      },
      {
        id: 'not6',
        title: 'System Update',
        message: 'Scheduled maintenance tonight at 11 PM EST',
        type: 'info',
        timestamp: '2026-12-11T16:00:00Z',
        read: true
      }
    ]);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => notif.id === id ? { ...notif, read: true } : notif)
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="text-green-600" size={20} />;
      case 'warning': return <AlertCircle className="text-yellow-600" size={20} />;
      case 'error': return <XCircle className="text-red-600" size={20} />;
      default: return <Info className="text-blue-600" size={20} />;
    }
  };

  const getTypeVariant = (type: string): 'success' | 'warning' | 'danger' | 'info' => {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'danger';
      default: return 'info';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="text-teal-500" size={24} />
            <h2 className="text-xl font-semibold text-navy-800">All Notifications</h2>
          </div>
          <Badge variant="info">{notifications.filter(n => !n.read).length} unread</Badge>
        </div>
      </Card>

      <div className="space-y-3">
        {notifications.map(notif => (
          <Card 
            key={notif.id} 
            className={`${!notif.read ? 'border-l-4 border-teal-500 bg-teal-50/30' : ''}`}
            onClick={() => !notif.read && markAsRead(notif.id)}
          >
            <div className="flex items-start gap-4">
              <div className="mt-1">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-semibold text-navy-800">{notif.title}</h3>
                  <Badge variant={getTypeVariant(notif.type)}>{notif.type}</Badge>
                </div>
                <p className="text-sm text-gray-700 mb-2">{notif.message}</p>
                <p className="text-xs text-gray-500">
                  {new Date(notif.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
