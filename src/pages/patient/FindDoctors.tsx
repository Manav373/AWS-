import { useState } from 'react';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Modal } from '../../components/Modal';
import { Badge } from '../../components/Badge';
import { Search, Star, Calendar } from 'lucide-react';
import { mockDoctors } from '../../data/mockData';
import { Doctor } from '../../types';

export const FindDoctors = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const specialties = ['All', 'Cardiology', 'Pediatrics', 'Dermatology', 'Orthopedics'];

  const filteredDoctors = mockDoctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'All' || doctor.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  const handleBooking = () => {
    setBookingSuccess(true);
    setTimeout(() => {
      setSelectedDoctor(null);
      setBookingSuccess(false);
    }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search doctors by name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {specialties.map(specialty => (
              <button
                key={specialty}
                onClick={() => setSelectedSpecialty(specialty)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedSpecialty === specialty
                    ? 'bg-navy-700 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {specialty}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDoctors.map(doctor => (
          <Card key={doctor.id} className="hover:shadow-lg transition-shadow">
            <div className="flex gap-4">
              <img
                src={doctor.image}
                alt={doctor.name}
                className="w-24 h-24 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-navy-800">{doctor.name}</h3>
                <Badge variant="info" className="mt-1">{doctor.specialty}</Badge>
                
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Star className="text-yellow-500 fill-yellow-500" size={16} />
                    <span className="font-medium">{doctor.rating}</span>
                  </div>
                  <span>{doctor.experience} years exp.</span>
                </div>

                <div className="mt-3">
                  <p className="text-xs text-gray-600 mb-1">Available:</p>
                  <div className="flex flex-wrap gap-1">
                    {doctor.availability.map(day => (
                      <span key={day} className="text-xs px-2 py-1 bg-teal-50 text-teal-700 rounded">
                        {day}
                      </span>
                    ))}
                  </div>
                </div>

                <Button
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => setSelectedDoctor(doctor)}
                >
                  Book Appointment
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <Card>
          <div className="text-center py-12 text-gray-500">
            <Search className="mx-auto mb-4 text-gray-400" size={48} />
            <p>No doctors found matching your criteria</p>
          </div>
        </Card>
      )}

      <Modal
        isOpen={!!selectedDoctor && !bookingSuccess}
        onClose={() => setSelectedDoctor(null)}
        title="Book Appointment"
      >
        {selectedDoctor && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <img
                src={selectedDoctor.image}
                alt={selectedDoctor.name}
                className="w-16 h-16 rounded-lg"
              />
              <div>
                <h3 className="font-semibold text-navy-800">{selectedDoctor.name}</h3>
                <p className="text-sm text-gray-600">{selectedDoctor.specialty}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
              <Input type="date" min={new Date().toISOString().split('T')[0]} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Time</label>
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit</label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
                rows={3}
                placeholder="Briefly describe your symptoms or reason for visit..."
              />
            </div>

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs text-yellow-800">
                <strong>Demo Note:</strong> This is a demonstration. No real appointment will be created.
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setSelectedDoctor(null)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleBooking}>
                Confirm Booking
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={bookingSuccess}
        onClose={() => setBookingSuccess(false)}
        title="Booking Confirmed!"
      >
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="text-green-600" size={32} />
          </div>
          <p className="text-gray-700">
            Your appointment request has been submitted successfully.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            (Demo only - no real booking created)
          </p>
        </div>
      </Modal>
    </div>
  );
};
