import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { services } from './ServicesSection';
import { barbers } from './StaffSection';
import { Clock, CheckCircle2, X } from 'lucide-react';

const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
  '6:00 PM', '6:30 PM'
];


export function BookingDialog({ open, onOpenChange, selectedServiceId, selectedBarberId }) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState('');
  const [selectedBarber, setSelectedBarber] = useState('');
  const [selectedDate, setSelectedDate] = useState(undefined);
  const [selectedTime, setSelectedTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    if (selectedServiceId) {
      setSelectedService(selectedServiceId);
    }
    if (selectedBarberId) {
      setSelectedBarber(selectedBarberId);
    }
  }, [selectedServiceId, selectedBarberId]);

  const handleOpenChange = (newOpen) => {
    if (!newOpen) {
      setTimeout(() => {
        setStep(1);
        setSelectedService(selectedServiceId || '');
        setSelectedBarber(selectedBarberId || '');
        setSelectedDate(undefined);
        setSelectedTime('');
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        setNotes('');
        setIsConfirmed(false);
      }, 200);
    }
    onOpenChange(newOpen);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
    setTimeout(() => {
      handleOpenChange(false);
    }, 3000);
  };

  const canProceed = () => {
    if (step === 1) return selectedService && selectedBarber;
    if (step === 2) return selectedDate && selectedTime;
    if (step === 3) return customerName && customerEmail && customerPhone;
    return false;
  };

  const selectedServiceData = services.find(s => s.id === selectedService);
  const selectedBarberData = barbers.find(b => b.id === selectedBarber);

  if (!open) return null;

  if (isConfirmed) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <div className="text-center py-8">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-600" />
            <h2 className="text-2xl mb-4 text-amber-950">Booking Confirmed!</h2>
            <p className="text-amber-800 mb-6">
              You will receive a confirmation email at {customerEmail}
            </p>
            <div className="bg-amber-50 p-4 rounded-lg text-left">
              <p className="text-sm mb-2"><span className="text-amber-700">Service:</span> {selectedServiceData?.name}</p>
              <p className="text-sm mb-2"><span className="text-amber-700">Barber:</span> {selectedBarberData?.name}</p>
              <p className="text-sm mb-2"><span className="text-amber-700">Date:</span> {selectedDate?.toLocaleDateString()}</p>
              <p className="text-sm"><span className="text-amber-700">Time:</span> {selectedTime}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="p-6 border-b border-amber-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-amber-950">Book Appointment</h2>
              <p className="text-amber-700 mt-1">
                Step {step} of 3: {step === 1 ? 'Select Service & Barber' : step === 2 ? 'Choose Date & Time' : 'Your Information'}
              </p>
            </div>
            <button
              onClick={() => handleOpenChange(false)}
              className="p-2 hover:bg-amber-50 rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <label htmlFor="service" className="block text-amber-900 font-medium">Service</label>
                <select
                  id="service"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 rounded-md bg-white text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} - ${service.price} ({service.duration} min)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="barber" className="block text-amber-900 font-medium">Barber</label>
                <select
                  id="barber"
                  value={selectedBarber}
                  onChange={(e) => setSelectedBarber(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 rounded-md bg-white text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">Select a barber</option>
                  {barbers.filter(b => b.available).map((barber) => (
                    <option key={barber.id} value={barber.id}>
                      {barber.name} - {barber.specialty}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-2">
                <label className="block text-amber-900 font-medium">Select Date</label>
                <div className="flex justify-center">
                  <Calendar
                    onChange={setSelectedDate}
                    value={selectedDate}
                    tileDisabled={({ date }) => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const checkDate = new Date(date);
                      checkDate.setHours(0, 0, 0, 0);
                      return checkDate < today || date.getDay() === 0;
                    }}
                    className="react-calendar-custom"
                  />
                </div>
              </div>

              {selectedDate && (
                <div className="space-y-2">
                  <label className="block text-amber-900 font-medium">Select Time</label>
                  <div className="grid grid-cols-4 gap-2">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-center ${
                          selectedTime === time
                            ? 'bg-amber-700 hover:bg-amber-800 text-white'
                            : 'border border-amber-300 text-amber-900 hover:bg-amber-50'
                        }`}
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="bg-amber-50 p-4 rounded-lg mb-4 border border-amber-200">
                <h3 className="mb-2 text-amber-950 font-semibold">Booking Summary</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="text-amber-700">Service:</span> {selectedServiceData?.name}</p>
                  <p><span className="text-amber-700">Barber:</span> {selectedBarberData?.name}</p>
                  <p><span className="text-amber-700">Date:</span> {selectedDate?.toLocaleDateString()}</p>
                  <p><span className="text-amber-700">Time:</span> {selectedTime}</p>
                  <p><span className="text-amber-700">Duration:</span> {selectedServiceData?.duration} min</p>
                  <p className="text-lg pt-2 text-amber-950"><span className="text-amber-700">Total:</span> ${selectedServiceData?.price}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-amber-900 font-medium">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="block text-amber-900 font-medium">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full px-3 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-amber-900 font-medium">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(214) 555-0123"
                    className="w-full px-3 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="notes" className="block text-amber-900 font-medium">Special Notes (Optional)</label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special requests or preferences..."
                    rows={4}
                    className="w-full px-3 py-2 border border-amber-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-between p-6 border-t border-amber-200">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className={`px-4 py-2 rounded-md transition-colors ${
              step === 1
                ? 'border border-amber-300 text-amber-300 cursor-not-allowed'
                : 'border border-amber-300 text-amber-900 hover:bg-amber-50'
            }`}
          >
            Back
          </button>
          {step < 3 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`px-4 py-2 rounded-md transition-colors ${
                canProceed()
                  ? 'bg-amber-700 hover:bg-amber-800 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleConfirm}
              disabled={!canProceed()}
              className={`px-4 py-2 rounded-md transition-colors ${
                canProceed()
                  ? 'bg-amber-700 hover:bg-amber-800 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Confirm Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
