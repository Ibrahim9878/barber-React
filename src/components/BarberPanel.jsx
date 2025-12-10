import { useState } from 'react';
import CalendarComponent from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Calendar as CalendarIcon, Clock, User, Phone, Mail, LogOut, Home } from 'lucide-react';

// Mock appointments data
const generateAppointments = () => {
  const appointments = [];
  const today = new Date();
  const customers = [
    { id: '1', name: 'John Doe', email: 'john.doe@example.com', phone: '(214) 555-0123' },
    { id: '2', name: 'Marcus Thompson', email: 'marcus.t@example.com', phone: '(214) 555-0124' },
    { id: '3', name: 'Robert Kim', email: 'robert.kim@example.com', phone: '(214) 555-0125' },
    { id: '4', name: 'Alex Martinez', email: 'alex.m@example.com', phone: '(214) 555-0126' },
    { id: '5', name: 'Chris Peterson', email: 'chris.p@example.com', phone: '(214) 555-0127' }
  ];

  const services = ['Signature Haircut', 'Beard Trim & Shape', 'Haircut & Beard Combo', 'Hot Towel Shave'];
  const timeSlots = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'];

  // Generate appointments for next 14 days
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    // 2-4 appointments per day
    const numAppointments = Math.floor(Math.random() * 3) + 2;
    for (let j = 0; j < numAppointments; j++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const service = services[Math.floor(Math.random() * services.length)];
      const timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];

      appointments.push({
        id: `appt-${i}-${j}`,
        date: new Date(date),
        time: timeSlot,
        customer: customer,
        service: service,
        status: Math.random() > 0.2 ? 'confirmed' : 'pending'
      });
    }
  }

  return appointments.sort((a, b) => {
    if (a.date.getTime() !== b.date.getTime()) {
      return a.date.getTime() - b.date.getTime();
    }
    return a.time.localeCompare(b.time);
  });
};

export function BarberPanel({ onLogout, onBackToSite }) {
  const [appointments] = useState(generateAppointments());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    return appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.toDateString() === date.toDateString();
    });
  };

  const selectedAppointments = getAppointmentsForDate(selectedDate);

  const todayAppointments = getAppointmentsForDate(new Date());
  const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
  const totalCustomers = new Set(appointments.map(a => a.customer.id)).size;

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <header className="bg-white border-b border-amber-200 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-amber-950">Barber Dashboard</h1>
              <p className="text-sm text-amber-700">Manage your appointments and customers</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onBackToSite}
                className="px-4 py-2 border border-amber-300 text-amber-900 hover:bg-amber-50 rounded-md transition-colors flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Site
              </button>
              <button
                onClick={onLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Calendar - Left Side */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-amber-200 rounded-lg shadow-sm p-4 sticky top-24">
              <CalendarComponent
                onChange={setSelectedDate}
                value={selectedDate}
                className="react-calendar-custom"
              />
            </div>
          </div>
          {/* Appointments List - Right Side */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-amber-200 rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <CalendarIcon className="w-5 h-5 text-amber-700" />
                <h2 className="text-xl font-semibold text-amber-950">
                  {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </h2>
              </div>

              <div className="max-h-[600px] overflow-y-auto">
                {selectedAppointments.length === 0 ? (
                  <div className="text-center py-12 text-amber-700">
                    <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-amber-300" />
                    <p className="text-lg">No appointments scheduled</p>
                    <p className="text-sm mt-2">Select a date to view appointments</p>
                  </div>
                ) : (
                  <div className="grid grid-rows-2 gap-6">
                    {selectedAppointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="border border-amber-200 rounded-lg p-8 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-6 h-6 text-amber-600" />
                            <span className="font-semibold text-lg text-amber-950">{appointment.time}</span>
                          </div>
                          <span className={`px-4 py-2 text-base rounded-md ${appointment.status === 'confirmed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                            }`}>
                            {appointment.status}
                          </span>
                        </div>

                        <div className="mb-3">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="w-6 h-6 text-amber-600" />
                            <span className="font-medium text-lg text-amber-950">{appointment.customer.name}</span>
                          </div>
                          <div className="flex items-center gap-2 mb-2 text-lg text-amber-700">
                            <Mail className="w-5 h-5" />
                            <span>{appointment.customer.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-lg text-amber-700">
                            <Phone className="w-5 h-5" />
                            <span>{appointment.customer.phone}</span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-amber-100">
                          <p className="text-lg text-amber-900">
                            <span className="font-medium">Service:</span> {appointment.service}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-amber-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 rounded-lg">
                <CalendarIcon className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <p className="text-sm text-amber-700">Today's Appointments</p>
                <p className="text-2xl font-bold text-amber-950">{todayAppointments.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-amber-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="w-6 h-6 text-green-700" />
              </div>
              <div>
                <p className="text-sm text-amber-700">Confirmed</p>
                <p className="text-2xl font-bold text-amber-950">{confirmedCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-amber-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <User className="w-6 h-6 text-yellow-700" />
              </div>
              <div>
                <p className="text-sm text-amber-700">Total Customers</p>
                <p className="text-2xl font-bold text-amber-950">{totalCustomers}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
