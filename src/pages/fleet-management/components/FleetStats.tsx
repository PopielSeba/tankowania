import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface FleetStatistics {
  totalVehicles: number;
  activeVehicles: number;
  totalDrivers: number;
  assignedDrivers: number;
  totalFuelEntries: number;
  totalFuelConsumed: number;
  totalDistance: number;
  averageConsumption: number;
}

interface VehicleStats {
  vehicle_id: number;
  brand: string;
  model: string;
  license_plate: string;
  entries_count: number;
  total_fuel: number;
  total_distance: number;
  average_consumption: number;
  driver_name: string | null;
}

export default function FleetStats() {
  const [stats, setStats] = useState<FleetStatistics>({
    totalVehicles: 0,
    activeVehicles: 0,
    totalDrivers: 0,
    assignedDrivers: 0,
    totalFuelEntries: 0,
    totalFuelConsumed: 0,
    totalDistance: 0,
    averageConsumption: 0
  });
  const [vehicleStats, setVehicleStats] = useState<VehicleStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFleetStats();
  }, []);

  const fetchFleetStats = async () => {
    try {
      // Pobierz statystyki pojazdów
      const { data: vehiclesData, error: vehiclesError } = await supabase
        .from('vehicles')
        .select('*');

      if (vehiclesError) throw vehiclesError;

      // Pobierz statystyki kierowców
      const { data: driversData, error: driversError } = await supabase
        .from('profiles')
        .select('user_id, full_name, assigned_vehicle_id')
        .in('role', ['KIEROWCA', 'ADMINISTRATOR FLOTY', 'ADMIN']);

      if (driversError) throw driversError;

      // Pobierz wpisy tankowania
      const { data: entriesData, error: entriesError } = await supabase
        .from('fuel_entries')
        .select('*');

      if (entriesError) throw entriesError;

      // Oblicz podstawowe statystyki
      const totalVehicles = vehiclesData?.length || 0;
      const activeVehicles = vehiclesData?.filter(v => v.status === 'AKTYWNY').length || 0;
      const totalDrivers = driversData?.length || 0;
      const assignedDrivers = driversData?.filter(d => d.assigned_vehicle_id).length || 0;
      const totalFuelEntries = entriesData?.length || 0;
      const totalFuelConsumed = entriesData?.reduce((sum, entry) => sum + (entry.fuel_amount || 0), 0) || 0;
      const totalDistance = entriesData?.reduce((sum, entry) => sum + (entry.distance || 0), 0) || 0;
      const averageConsumption = totalDistance > 0 ? (totalFuelConsumed / totalDistance) * 100 : 0;

      setStats({
        totalVehicles,
        activeVehicles,
        totalDrivers,
        assignedDrivers,
        totalFuelEntries,
        totalFuelConsumed,
        totalDistance,
        averageConsumption
      });

      // Oblicz statystyki dla każdego pojazdu
      const vehicleStatsData = vehiclesData?.map(vehicle => {
        const vehicleEntries = entriesData?.filter(entry => entry.vehicle_id === vehicle.id) || [];
        const driver = driversData?.find(d => d.assigned_vehicle_id === vehicle.id);
        
        const entries_count = vehicleEntries.length;
        const total_fuel = vehicleEntries.reduce((sum, entry) => sum + (entry.fuel_amount || 0), 0);
        const total_distance = vehicleEntries.reduce((sum, entry) => sum + (entry.distance || 0), 0);
        const average_consumption = total_distance > 0 ? (total_fuel / total_distance) * 100 : 0;

        return {
          vehicle_id: vehicle.id,
          brand: vehicle.brand,
          model: vehicle.model,
          license_plate: vehicle.license_plate,
          entries_count,
          total_fuel,
          total_distance,
          average_consumption,
          driver_name: driver?.full_name || null
        };
      }) || [];

      setVehicleStats(vehicleStatsData);
    } catch (error) {
      console.error('Błąd pobierania statystyk floty:', error);
    } finally {
      setLoading(false);
    }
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
      <h2 className="text-lg font-semibold text-gray-900">Statystyki floty</h2>

      {/* Ogólne statystyki */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-car-line text-blue-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Pojazdy</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.activeVehicles}/{stats.totalVehicles}
              </p>
              <p className="text-xs text-gray-500">aktywne/wszystkie</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-green-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Kierowcy</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.assignedDrivers}/{stats.totalDrivers}
              </p>
              <p className="text-xs text-gray-500">przypisani/wszyscy</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-gas-station-line text-yellow-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Paliwo</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totalFuelConsumed.toFixed(1)}L
              </p>
              <p className="text-xs text-gray-500">{stats.totalFuelEntries} tankowań</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-road-map-line text-purple-600"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Dystans</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totalDistance.toLocaleString()}km
              </p>
              <p className="text-xs text-gray-500">
                śr. {stats.averageConsumption.toFixed(1)}L/100km
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Statystyki pojazdów */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Statystyki pojazdów</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pojazd
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kierowca
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tankowania
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paliwo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dystans
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Spalanie
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {vehicleStats.map((vehicle) => (
                <tr key={vehicle.vehicle_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {vehicle.brand} {vehicle.model}
                      </div>
                      <div className="text-sm text-gray-500">
                        {vehicle.license_plate}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.driver_name || (
                      <span className="text-gray-400 italic">Nieprzypisany</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.entries_count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.total_fuel.toFixed(1)}L
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.total_distance.toLocaleString()}km
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle.average_consumption > 0 ? (
                      <span className={`${
                        vehicle.average_consumption > 10 
                          ? 'text-red-600' 
                          : vehicle.average_consumption > 8 
                          ? 'text-yellow-600' 
                          : 'text-green-600'
                      }`}>
                        {vehicle.average_consumption.toFixed(1)}L/100km
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {vehicleStats.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-bar-chart-line text-gray-400 text-2xl"></i>
            </div>
            <p className="text-gray-500">Brak danych do wyświetlenia</p>
          </div>
        )}
      </div>
    </div>
  );
}