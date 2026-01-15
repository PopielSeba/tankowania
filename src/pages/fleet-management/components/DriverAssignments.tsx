import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Driver {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  assigned_vehicle_id: string | null;
}

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  license_plate: string;
}

interface Assignment {
  driver: Driver;
  vehicle: Vehicle | null;
}

export default function DriverAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Pobierz kierowców
      const { data: driversData, error: driversError } = await supabase
        .from('profiles')
        .select('user_id, full_name, email, phone, role, assigned_vehicle_id')
        .in('role', ['KIEROWCA', 'ADMINISTRATOR FLOTY', 'ADMIN']);

      if (driversError) throw driversError;

      // Pobierz pojazdy
      const { data: vehiclesData, error: vehiclesError } = await supabase
        .from('vehicles')
        .select('id, brand, model, license_plate');

      if (vehiclesError) throw vehiclesError;

      setVehicles(vehiclesData || []);

      // Połącz dane kierowców z pojazdami
      const assignmentsData = (driversData || []).map(driver => ({
        driver,
        vehicle: vehiclesData?.find(v => v.id === driver.assigned_vehicle_id) || null
      }));

      setAssignments(assignmentsData);
    } catch (error) {
      console.error('Błąd pobierania danych:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignVehicle = async (driverUserId: string, vehicleId: string | null) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ assigned_vehicle_id: vehicleId })
        .eq('user_id', driverUserId);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Błąd przypisywania pojazdu:', error);
    }
  };

  const getAvailableVehicles = (currentVehicleId: string | null) => {
    // Pojazdy dostępne = wszystkie pojazdy + aktualnie przypisany pojazd
    const assignedVehicleIds = assignments
      .map(a => a.vehicle?.id)
      .filter(id => id !== null && id !== currentVehicleId);
    
    return vehicles.filter(v => !assignedVehicleIds.includes(v.id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Przypisania kierowców do pojazdów</h2>
        <div className="text-sm text-gray-500">
          Pojazdów: {vehicles.length} | Kierowców: {assignments.length}
        </div>
      </div>

      {/* Statystyki */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-check-line text-green-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Przypisani kierowcy</p>
              <p className="text-2xl font-semibold text-gray-900">
                {assignments.filter(a => a.vehicle).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-unfollow-line text-yellow-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Bez przypisania</p>
              <p className="text-2xl font-semibold text-gray-900">
                {assignments.filter(a => !a.vehicle).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-car-line text-blue-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Dostępne pojazdy</p>
              <p className="text-2xl font-semibold text-gray-900">
                {getAvailableVehicles(null).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista przypisań */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kierowca
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rola
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Przypisany pojazd
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Akcje
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {assignments.map((assignment) => (
                <tr key={assignment.driver.user_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {assignment.driver.full_name || 'Brak imienia'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {assignment.driver.email}
                      </div>
                      {assignment.driver.phone && (
                        <div className="text-sm text-gray-500">
                          {assignment.driver.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      assignment.driver.role === 'ADMIN' 
                        ? 'bg-red-100 text-red-800'
                        : assignment.driver.role === 'ADMINISTRATOR FLOTY'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {assignment.driver.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {assignment.vehicle ? (
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {assignment.vehicle.brand} {assignment.vehicle.model}
                        </div>
                        <div className="text-sm text-gray-500">
                          {assignment.vehicle.license_plate}
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 italic">Brak przypisania</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={assignment.vehicle?.id || ''}
                      onChange={(e) => {
                        const vehicleId = e.target.value || null;
                        handleAssignVehicle(assignment.driver.user_id, vehicleId);
                      }}
                      className="text-sm border border-gray-300 rounded-md px-3 py-1 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Brak przypisania</option>
                      {getAvailableVehicles(assignment.vehicle?.id || null).map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.brand} {vehicle.model} ({vehicle.license_plate})
                        </option>
                      ))}
                      {assignment.vehicle && (
                        <option value={assignment.vehicle.id}>
                          {assignment.vehicle.brand} {assignment.vehicle.model} ({assignment.vehicle.license_plate})
                        </option>
                      )}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {assignments.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-user-settings-line text-gray-400 text-2xl"></i>
            </div>
            <p className="text-gray-500">Brak kierowców w systemie</p>
          </div>
        )}
      </div>
    </div>
  );
}