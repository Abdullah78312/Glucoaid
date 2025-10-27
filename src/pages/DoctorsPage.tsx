import React, { useEffect, useState } from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/doctors')
      .then((response) => response.json())
      .then((data) => {
        setDoctors(data);
      })
      .catch((error) => console.error('Error fetching doctor data:', error));
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Diabetes Care Specialists</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.length > 0 ? (
          doctors.map((doctor, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="relative h-48">
                <img
                  src={doctor.image || 'https://via.placeholder.com/300'}
                  alt={doctor.name || 'Unknown Doctor'}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800">{doctor.name || 'Unknown Doctor'}</h2>
                <p className="text-blue-600 font-medium">Experience: {doctor.experience || 'N/A'}</p>

                <p className="mt-2 text-gray-600">{doctor.patients_satisfied || 'No data'} satisfied patients</p>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{doctor.location || 'Location not available'}</span>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{doctor.phone || 'N/A'}</span>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>{doctor.email || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-600">Loading doctors...</p>
        )}
      </div>
    </div>
  );
}
