import { useState, useEffect, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../api';
import { Clock, CheckCircle2, X } from 'lucide-react';

const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
  '6:00 PM', '6:30 PM'
];


export function BookingDialog({ open, onOpenChange, selectedServiceId, selectedBarberId, user }) {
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
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerData, setCustomerData] = useState(null);
  const [barberAppointments, setBarberAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Fetch customer data if user is logged in
  useEffect(() => {
    const fetchCustomerData = async () => {
      if (!user || !user.token) {
        // If no user, clear customer data
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        return;
      }

      // Pre-fill email from user object immediately
      if (user.email) {
        setCustomerEmail(user.email);
      }

      try {
        // Extract customer ID from token
        const token = user.token;
        const payload = JSON.parse(atob(token.split('.')[1]));
        const customerId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
          payload.nameid ||
          payload.sub;

        if (customerId) {
          try {
            const customerResponse = await api.customer.getCustomerById(customerId);
            const customer = customerResponse?.data || customerResponse;

            if (customer) {
              setCustomerData(customer);
              // Pre-fill form fields
              const fullName = `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
              if (fullName) setCustomerName(fullName);
              if (customer.email) setCustomerEmail(customer.email);
              if (customer.phoneNumber) setCustomerPhone(customer.phoneNumber);
            }
          } catch (customerErr) {
            // Handle 403 Forbidden or other errors gracefully
            if (customerErr.status === 403 || customerErr.message?.includes('403') || customerErr.message?.includes('Forbidden')) {
              // User doesn't have permission to access customer data, or endpoint requires different auth
              // Just use the email from user object and let them fill in the rest manually
              console.log('Cannot access customer data (403 Forbidden). User will need to fill form manually.');
              // Email is already set from user object above, so we're good
            } else {
              // For other errors, just log but don't show to user
              console.error('Error fetching customer data:', customerErr);
            }
          }
        }
      } catch (err) {
        // Handle token parsing errors or other issues
        console.error('Error processing user token:', err);
        // Email is already set from user object above, so we're good
      }
    };

    if (open) {
      fetchCustomerData();
    }
  }, [open, user]);

  // Fetch services and barbers from API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch services
        const servicesResponse = await api.service.getAllServices({ Page: 1, Size: 100 });
        let servicesList = [];

        if (Array.isArray(servicesResponse)) {
          servicesList = servicesResponse;
        } else if (servicesResponse?.data) {
          servicesList = Array.isArray(servicesResponse.data) ? servicesResponse.data : (servicesResponse.data?.items || []);
        } else if (servicesResponse?.items) {
          servicesList = servicesResponse.items;
        } else if (servicesResponse?.result) {
          servicesList = Array.isArray(servicesResponse.result) ? servicesResponse.result : (servicesResponse.result?.items || []);
        } else {
          const arrayKeys = Object.keys(servicesResponse || {}).filter(key => Array.isArray(servicesResponse[key]));
          if (arrayKeys.length > 0) {
            servicesList = servicesResponse[arrayKeys[0]];
          }
        }

        const transformedServices = servicesList.map((s, index) => ({
          id: s.id || s.serviceId || `service-${index}-${Date.now()}`,
          name: s.name || 'Service',
          description: s.description || '',
          duration: s.durationInMinutes || 30,
          price: s.price || 0,
          category: s.category || 'all',
          popular: s.popular || false
        }));

        setServices(transformedServices);

        // Fetch barbers
        const barbersResponse = await api.barber.getAllBarbers({ Page: 1, Size: 100 });
        let barbersList = [];

        if (Array.isArray(barbersResponse)) {
          barbersList = barbersResponse;
        } else if (barbersResponse?.data) {
          barbersList = Array.isArray(barbersResponse.data) ? barbersResponse.data : (barbersResponse.data?.items || []);
        } else if (barbersResponse?.items) {
          barbersList = barbersResponse.items;
        } else if (barbersResponse?.result) {
          barbersList = Array.isArray(barbersResponse.result) ? barbersResponse.result : (barbersResponse.result?.items || []);
        } else {
          const arrayKeys = Object.keys(barbersResponse || {}).filter(key => Array.isArray(barbersResponse[key]));
          if (arrayKeys.length > 0) {
            barbersList = barbersResponse[arrayKeys[0]];
          }
        }

        const transformedBarbers = barbersList.map((b, index) => {
          // Ensure email is properly extracted - check multiple possible field names
          // Handle null values explicitly - check for BarberEmail, email, Email, etc.
          const barberEmail = (b.BarberEmail && b.BarberEmail !== null && b.BarberEmail !== '') ? b.BarberEmail :
                             (b.email && b.email !== null && b.email !== '') ? b.email :
                             (b.Email && b.Email !== null && b.Email !== '') ? b.Email :
                             (b.emailAddress && b.emailAddress !== null && b.emailAddress !== '') ? b.emailAddress :
                             (b.user?.BarberEmail && b.user.BarberEmail !== null && b.user.BarberEmail !== '') ? b.user.BarberEmail :
                             (b.user?.email && b.user.email !== null && b.user.email !== '') ? b.user.email :
                             (b.user?.Email && b.user.Email !== null && b.user.Email !== '') ? b.user.Email :
                             '';

          if (!barberEmail && import.meta.env.DEV) {
            // Log the full barber object to see what fields are actually available
            console.warn('Barber missing email:', { 
              id: b.id, 
              firstName: b.firstName, 
              lastName: b.lastName,
              availableFields: Object.keys(b),
              emailValue: b.email,
              BarberEmailValue: b.BarberEmail,
              fullObject: b // Log full object for debugging
            });
          }

          return {
            id: b.id || b.barberId || `barber-${index}-${Date.now()}`,
            email: barberEmail, // Store email for API calls (required for appointments)
            name: `${b.firstName || ''} ${b.lastName || ''}`.trim() || 'Unknown Barber',
            specialty: b.description || 'Professional Barber',
            rating: b.rating || 4.5,
            reviews: 0,
            image: b.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
            experience: b.age ? `${b.age} years` : 'Experienced',
            available: true
          };
        });
        // Don't filter out barbers without email - show them in dropdown, handle email requirement when booking

        setBarbers(transformedBarbers);
      } catch (err) {
        console.error('Error fetching data for booking:', err);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (selectedServiceId) {
      setSelectedService(selectedServiceId);
    }
    if (selectedBarberId) {
      setSelectedBarber(selectedBarberId);
    }
  }, [selectedServiceId, selectedBarberId]);

  // Convert time string to minutes from start of day (e.g., "9:00 AM" -> 540)
  const timeToMinutes = (timeStr) => {
    const [time, period] = timeStr.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    let totalMinutes = hours * 60 + minutes;
    if (period === 'PM' && hours !== 12) {
      totalMinutes += 12 * 60;
    } else if (period === 'AM' && hours === 12) {
      totalMinutes -= 12 * 60;
    }
    return totalMinutes;
  };

  // Compute selected service and barber data (used in multiple places)
  const selectedServiceData = useMemo(() => {
    return services.find(s => s.id === selectedService);
  }, [services, selectedService]);

  const selectedBarberData = useMemo(() => {
    return barbers.find(b => b.id === selectedBarber);
  }, [barbers, selectedBarber]);

  // Fetch appointments when barber and date are selected
  useEffect(() => {
    const fetchAppointments = async () => {
      if (!selectedBarber || !selectedDate) {
        setBarberAppointments([]);
        // Clear selected time if barber or date is cleared
        if (!selectedBarber || !selectedDate) {
          setSelectedTime('');
        }
        setBookingError(null); // Clear any booking errors
        return;
      }

      // Get barber email from selected barber
      let barberData = barbers?.find(b => b.id === selectedBarber);
      
      // If barber not found in array, try to fetch it by ID
      if (!barberData && selectedBarber) {
        try {
          const fullBarber = await api.barber.getBarberById(selectedBarber);
          const barberResponse = fullBarber?.data || fullBarber;
          if (barberResponse) {
            // Check for BarberEmail, email, Email, etc. and handle null values
            const barberEmail = (barberResponse.BarberEmail && barberResponse.BarberEmail !== null && barberResponse.BarberEmail !== '') ? barberResponse.BarberEmail :
                               (barberResponse.email && barberResponse.email !== null && barberResponse.email !== '') ? barberResponse.email :
                               (barberResponse.Email && barberResponse.Email !== null && barberResponse.Email !== '') ? barberResponse.Email :
                               '';
            barberData = {
              id: barberResponse.id || selectedBarber,
              email: barberEmail,
              name: `${barberResponse.firstName || ''} ${barberResponse.lastName || ''}`.trim() || 'Barber'
            };
          }
        } catch (err) {
          // Silently handle - barber might not be accessible, just show empty appointments
          console.warn('Could not fetch barber by ID:', err);
        }
      }

      if (!barberData || !barberData.email || barberData.email.trim() === '') {
        // If no barber data or email, just show empty appointments (don't block the UI)
        setBarberAppointments([]);
        setBookingError(null);
        return;
      }

      setLoadingAppointments(true);
      try {
        // Use Appointment API to get appointments by barber email (case-sensitive: BarberEmail)
        const response = await api.appointment.getByBarberEmail({
          BarberEmail: barberData.email,
          Page: 1,
          Size: 1000
        });

        // Handle different response structures
        let appointmentsList = [];

        if (Array.isArray(response)) {
          appointmentsList = response;
        } else if (response?.data) {
          appointmentsList = Array.isArray(response.data) ? response.data : (response.data?.items || []);
        } else if (response?.items) {
          appointmentsList = response.items;
        } else if (response?.result) {
          appointmentsList = Array.isArray(response.result) ? response.result : (response.result?.items || []);
        } else {
          const arrayKeys = Object.keys(response || {}).filter(key => Array.isArray(response[key]));
          if (arrayKeys.length > 0) {
            appointmentsList = response[arrayKeys[0]];
          }
        }

        // Filter appointments for the selected date
        const selectedDateString = selectedDate.toDateString();
        const appointmentsForDate = appointmentsList.filter(apt => {
          let appointmentDate;
          if (apt.appointmentDate) {
            appointmentDate = new Date(apt.appointmentDate);
          } else if (apt.date) {
            appointmentDate = new Date(apt.date);
          } else if (apt.scheduledDate) {
            appointmentDate = new Date(apt.scheduledDate);
          } else {
            return false;
          }
          return appointmentDate.toDateString() === selectedDateString;
        });

        // Transform appointments to include time and duration
        const transformedAppointments = appointmentsForDate.map(apt => {
          let time = apt.time || apt.appointmentTime || apt.scheduledTime;
          let appointmentDate;

          if (apt.appointmentDate) {
            appointmentDate = new Date(apt.appointmentDate);
          } else if (apt.date) {
            appointmentDate = new Date(apt.date);
          } else if (apt.scheduledDate) {
            appointmentDate = new Date(apt.scheduledDate);
          }

          // If time is not separate, extract from datetime
          if (!time && appointmentDate) {
            const hours = appointmentDate.getHours();
            const minutes = appointmentDate.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const displayHours = hours % 12 || 12;
            time = `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
          }

          // Get service duration from appointment or service object or default to 30 minutes
          const serviceDuration = apt.service?.durationInMinutes ||
            apt.durationInMinutes ||
            apt.serviceDuration ||
            30;

          return {
            time: time || '9:00 AM',
            duration: serviceDuration
          };
        });

        setBarberAppointments(transformedAppointments);
      } catch (err) {
        // Handle errors gracefully
        if (err.status === 401 || err.status === 403) {
          // Unauthorized - user might not be logged in, but don't block booking flow
          console.warn('Unauthorized to fetch appointments:', err);
          setBarberAppointments([]);
        } else if (err.status === 404) {
          // Endpoint not found - silently handle, show all slots as available
          console.warn('Appointments endpoint not found (404)');
          setBarberAppointments([]);
        } else {
          // Other errors - log but don't block
          console.error('Error fetching appointments:', err);
          setBarberAppointments([]);
        }
      } finally {
        setLoadingAppointments(false);
      }
    };

    fetchAppointments();
  }, [selectedBarber, selectedDate, barbers]);

  // Clear selected time if it becomes unavailable
  useEffect(() => {
    if (selectedTime && selectedBarber && selectedDate && selectedServiceData) {
      // Check if selected time is still available
      const slotStartMinutes = timeToMinutes(selectedTime);
      const serviceDuration = selectedServiceData.duration || 30;
      const slotEndMinutes = slotStartMinutes + serviceDuration;

      const hasConflict = barberAppointments.some(appointment => {
        const aptStartMinutes = timeToMinutes(appointment.time);
        const aptEndMinutes = aptStartMinutes + (appointment.duration || 30);
        return slotStartMinutes < aptEndMinutes && slotEndMinutes > aptStartMinutes;
      });

      if (hasConflict) {
        setSelectedTime('');
        setBookingError('This time slot is no longer available. Please select a different time.');
      }
    }
  }, [barberAppointments, selectedTime, selectedBarber, selectedDate, selectedServiceData]);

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
        setCustomerData(null);
        setBarberAppointments([]);
        setBookingError(null);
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

  const handleConfirm = async () => {
    // Final validation: Check if the time slot is still available
    if (!selectedBarber || !selectedDate || !selectedTime || !selectedServiceData) {
      setBookingError('Please complete all booking details.');
      return;
    }

    // Re-fetch appointments to ensure we have the latest data
    try {
      setBookingError(null);
      setLoadingAppointments(true);

      // Get barber email from selected barber
      let barberData = barbers?.find(b => b.id === selectedBarber);
      
      // If barber not found in array OR barber found but email is missing, try to fetch it by ID
      if ((!barberData || !barberData.email || barberData.email.trim() === '') && selectedBarber) {
        try {
          const fullBarber = await api.barber.getBarberById(selectedBarber);
          const barberResponse = fullBarber?.data || fullBarber;
          if (barberResponse) {
            // Check for BarberEmail, email, Email, etc. and handle null values
            const barberEmail = (barberResponse.BarberEmail && barberResponse.BarberEmail !== null && barberResponse.BarberEmail !== '') ? barberResponse.BarberEmail :
                               (barberResponse.email && barberResponse.email !== null && barberResponse.email !== '') ? barberResponse.email :
                               (barberResponse.Email && barberResponse.Email !== null && barberResponse.Email !== '') ? barberResponse.Email :
                               '';
            
            if (barberEmail) {
              // Update barberData with the fetched email
              if (barberData) {
                barberData.email = barberEmail;
              } else {
                barberData = {
                  id: barberResponse.id || selectedBarber,
                  email: barberEmail,
                  name: `${barberResponse.firstName || ''} ${barberResponse.lastName || ''}`.trim() || 'Barber'
                };
              }
              
              if (import.meta.env.DEV) {
                console.log('Successfully fetched barber email:', { id: selectedBarber, email: barberEmail });
              }
            } else {
              if (import.meta.env.DEV) {
                console.warn('Barber email still missing after fetch:', barberResponse);
              }
            }
          }
        } catch (err) {
          console.error('Could not fetch barber by ID:', err);
        }
      }

      if (!barberData) {
        setBookingError('Barber information not available. Please select a different barber.');
        setLoadingAppointments(false);
        return;
      }

      // Check if barber has email
      if (!barberData.email || barberData.email.trim() === '') {
        setBookingError('Barber email is missing. Unable to create appointment. Please contact support or select a different barber.');
        console.error('Barber data missing email after all attempts:', barberData);
        setLoadingAppointments(false);
        return;
      }

      // Use Appointment API to get appointments by barber email (case-sensitive: BarberEmail)
      const response = await api.appointment.getByBarberEmail({
        BarberEmail: barberData.email,
        Page: 1,
        Size: 1000
      });

      // Handle different response structures
      let appointmentsList = [];

      if (Array.isArray(response)) {
        appointmentsList = response;
      } else if (response?.data) {
        appointmentsList = Array.isArray(response.data) ? response.data : (response.data?.items || []);
      } else if (response?.items) {
        appointmentsList = response.items;
      } else if (response?.result) {
        appointmentsList = Array.isArray(response.result) ? response.result : (response.result?.items || []);
      } else {
        const arrayKeys = Object.keys(response || {}).filter(key => Array.isArray(response[key]));
        if (arrayKeys.length > 0) {
          appointmentsList = response[arrayKeys[0]];
        }
      }

      // Filter appointments for the selected date
      const selectedDateString = selectedDate.toDateString();
      const appointmentsForDate = appointmentsList.filter(apt => {
        let appointmentDate;
        if (apt.date) {
          appointmentDate = new Date(apt.date);
        } else if (apt.appointmentDate) {
          appointmentDate = new Date(apt.appointmentDate);
        } else if (apt.scheduledDate) {
          appointmentDate = new Date(apt.scheduledDate);
        } else {
          return false;
        }
        return appointmentDate.toDateString() === selectedDateString;
      });

      // Transform appointments to include time and duration
      const transformedAppointments = appointmentsForDate.map(apt => {
        let time = apt.time || apt.appointmentTime || apt.scheduledTime;
        let appointmentDate;

        if (apt.date) {
          appointmentDate = new Date(apt.date);
        } else if (apt.appointmentDate) {
          appointmentDate = new Date(apt.appointmentDate);
        } else if (apt.scheduledDate) {
          appointmentDate = new Date(apt.scheduledDate);
        }

        // If time is not separate, extract from datetime
        if (!time && appointmentDate) {
          const hours = appointmentDate.getHours();
          const minutes = appointmentDate.getMinutes();
          const ampm = hours >= 12 ? 'PM' : 'AM';
          const displayHours = hours % 12 || 12;
          time = `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        }

        // Get service duration from appointment or default to 30 minutes
        const serviceDuration = apt.service?.durationInMinutes ||
          apt.durationInMinutes ||
          apt.serviceDuration ||
          30;

        return {
          time: time || '9:00 AM',
          duration: serviceDuration
        };
      });

      // Check if the selected time slot is still available
      const slotStartMinutes = timeToMinutes(selectedTime);
      const serviceDuration = selectedServiceData.duration || 30;
      const slotEndMinutes = slotStartMinutes + serviceDuration;

      const hasConflict = transformedAppointments.some(appointment => {
        const aptStartMinutes = timeToMinutes(appointment.time);
        const aptEndMinutes = aptStartMinutes + (appointment.duration || 30);
        return slotStartMinutes < aptEndMinutes && slotEndMinutes > aptStartMinutes;
      });

      if (hasConflict) {
        setBookingError('This time slot is no longer available. Another customer has already booked it. Please select a different time.');
        setSelectedTime('');
        // Update the appointments list to reflect the conflict
        setBarberAppointments(transformedAppointments);
        return;
      }

      // Update appointments list with latest data
      setBarberAppointments(transformedAppointments);

      // Create the appointment via API
      const appointmentDate = new Date(selectedDate);
      const [timeStr, period] = selectedTime.split(' ');
      const [hours, minutes] = timeStr.split(':').map(Number);
      let appointmentHours = hours;
      if (period === 'PM' && hours !== 12) {
        appointmentHours += 12;
      } else if (period === 'AM' && hours === 12) {
        appointmentHours = 0;
      }
      appointmentDate.setHours(appointmentHours, minutes, 0, 0);

      // Get customer email from form or user object
      const customerEmailValue = customerEmail || user?.email;
      if (!customerEmailValue) {
        setBookingError('Customer email is required. Please provide your email address.');
        setLoadingAppointments(false);
        return;
      }

      // barberData is already validated above, reuse it here

      // Get service name from selected service
      if (!services || services.length === 0) {
        setBookingError('Service data not loaded. Please try again.');
        setLoadingAppointments(false);
        return;
      }

      const serviceData = services.find(s => s.id === selectedService);
      if (!serviceData || !serviceData.name) {
        setBookingError('Service name not found. Please select a different service.');
        setLoadingAppointments(false);
        return;
      }

      // Create appointment - match Swagger DTO exactly (case-sensitive field names)
      const appointmentPayload = {
        barberEmail: barberData.email,
        customerEmail: customerEmailValue,
        serviceName: serviceData.name
      };

      const createdAppointment = await api.appointment.addAppointment(appointmentPayload);

      // If validation passes, confirm the booking
      setIsConfirmed(true);
      setTimeout(() => {
        handleOpenChange(false);
      }, 3000);
    } catch (err) {
      console.error('Error validating/creating booking:', err);

      // Handle specific error cases
      if (err.status === 401 || err.status === 403) {
        setBookingError('You are not authorized to create appointments. Please log in again.');
      } else if (err.status === 400) {
        setBookingError(err.message || 'Invalid booking data. Please check your selections.');
      } else if (err.status === 409) {
        setBookingError('This time slot is already booked. Please select a different time.');
        setSelectedTime('');
      } else {
        setBookingError(err.message || 'Failed to create appointment. Please try again.');
      }
    } finally {
      setLoadingAppointments(false);
    }
  };

  // Check if a time slot is available
  const isTimeSlotAvailable = (timeSlot) => {
    if (!selectedBarber || !selectedDate || !selectedServiceData) {
      return true; // If no barber/date/service selected, show all as available
    }

    const slotStartMinutes = timeToMinutes(timeSlot);
    const serviceDuration = selectedServiceData.duration || 30;
    const slotEndMinutes = slotStartMinutes + serviceDuration;

    // Check if this slot conflicts with any existing appointment
    for (const appointment of barberAppointments) {
      const aptStartMinutes = timeToMinutes(appointment.time);
      const aptEndMinutes = aptStartMinutes + (appointment.duration || 30);

      // Check for overlap: slot starts before appointment ends AND slot ends after appointment starts
      if (slotStartMinutes < aptEndMinutes && slotEndMinutes > aptStartMinutes) {
        return false; // Conflict found
      }
    }

    return true; // No conflicts
  };

  const canProceed = () => {
    if (step === 1) return selectedService && selectedBarber;
    if (step === 2) return selectedDate && selectedTime && isTimeSlotAvailable(selectedTime);
    if (step === 3) return customerName && customerEmail && customerPhone;
    return false;
  }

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
                  {loading ? (
                    <option disabled>Loading services...</option>
                  ) : (
                    services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} - ${service.price} ({service.duration} min)
                      </option>
                    ))
                  )}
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
                  {loading ? (
                    <option disabled>Loading barbers...</option>
                  ) : barbers.length === 0 ? (
                    <option disabled>No barbers available</option>
                  ) : (
                    barbers.filter(b => b.available !== false).map((barber) => (
                      <option key={barber.id} value={barber.id}>
                        {barber.name} - {barber.specialty}
                      </option>
                    ))
                  )}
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
                  {loadingAppointments && (
                    <p className="text-sm text-amber-600 mb-2">Checking availability...</p>
                  )}
                  <div className="grid grid-cols-4 gap-2">
                    {timeSlots.map((time) => {
                      const isAvailable = isTimeSlotAvailable(time);
                      const isSelected = selectedTime === time;

                      return (
                        <button
                          key={time}
                          onClick={() => {
                            if (isAvailable) {
                              setSelectedTime(time);
                            }
                          }}
                          disabled={!isAvailable}
                          className={`px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-center ${!isAvailable
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
                              : isSelected
                                ? 'bg-amber-700 hover:bg-amber-800 text-white'
                                : 'border border-amber-300 text-amber-900 hover:bg-amber-50'
                            }`}
                          title={!isAvailable ? 'This time slot is already booked' : ''}
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          {time}
                        </button>
                      );
                    })}
                  </div>
                  {!loadingAppointments && barberAppointments.length > 0 && (
                    <p className="text-xs text-amber-600 mt-2">
                      {barberAppointments.length} appointment{barberAppointments.length !== 1 ? 's' : ''} already booked for this date
                    </p>
                  )}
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

              {bookingError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-red-700 font-medium">{bookingError}</p>
                  <button
                    onClick={() => {
                      setBookingError(null);
                      setStep(2); // Go back to time selection
                    }}
                    className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                  >
                    Go back to select a different time
                  </button>
                </div>
              )}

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
            className={`px-4 py-2 rounded-md transition-colors ${step === 1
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
              className={`px-4 py-2 rounded-md transition-colors ${canProceed()
                  ? 'bg-amber-700 hover:bg-amber-800 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleConfirm}
              disabled={!canProceed() || loadingAppointments}
              className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${canProceed() && !loadingAppointments
                  ? 'bg-amber-700 hover:bg-amber-800 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              {loadingAppointments ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  Validating...
                </>
              ) : (
                'Confirm Booking'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
