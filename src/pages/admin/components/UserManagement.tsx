import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'ADMIN' | 'ADMINISTRATOR_FLOTY' | 'KIEROWCA';
  vehicle_id: string | null;
  created_at: string;
  last_sign_in_at: string;
  entries_count: number;
}

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  norm_consumption: number;
  fuel_type: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchVehicles();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*');

      if (error) throw error;

      // Dla każdego użytkownika pobierz liczbę wpisów
      const usersWithStats = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { count } = await supabase
            .from('fuel_entries')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', profile.user_id);

          return {
            ...profile,
            id: profile.user_id,
            entries_count: count || 0
          };
        })
      );

      setUsers(usersWithStats);
    } catch (error) {
      console.error('Błąd pobierania użytkowników:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('brand', { ascending: true });

      if (error) throw error;
      setVehicles(data || []);
    } catch (error) {
      console.error('Błąd pobierania pojazdów:', error);
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditing(true);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: selectedUser.full_name,
          phone: selectedUser.phone,
          role: selectedUser.role,
          vehicle_id: selectedUser.vehicle_id
        })
        .eq('user_id', selectedUser.id);

      if (error) throw error;

      await fetchUsers();
      setIsEditing(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Błąd zapisywania użytkownika:', error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Czy na pewno chcesz usunąć tego użytkownika?')) return;

    try {
      const { error } = await supabase.auth.admin.deleteUser(userId);
      if (error) throw error;

      await fetchUsers();
    } catch (error) {
      console.error('Błąd usuwania użytkownika:', error);
    }
  };

  const getUserStats = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('fuel_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error) throw error;

      const entries = data || [];
      const totalFuel = entries.reduce((sum, entry) => sum + entry.fuel_amount, 0);
      const totalDistance = entries.reduce((sum, entry) => sum + entry.distance, 0);
      const avgConsumption = totalDistance > 0 ? (totalFuel / totalDistance) * 100 : 0;

      return {
        totalEntries: entries.length,
        totalFuel: totalFuel.toFixed(2),
        totalDistance: totalDistance.toFixed(0),
        avgConsumption: avgConsumption.toFixed(2)
      };
    } catch (error) {
      console.error('Błąd pobierania statystyk:', error);
      return null;
    }
  };

  const [userStats, setUserStats] = useState<any>(null);

  const showUserStats = async (userId: string) => {
    const stats = await getUserStats(userId);
    setUserStats(stats);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <i className="ri-user-settings-line text-blue-600 mr-2"></i>
          Zarządzanie użytkownikami
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Użytkownik
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rola
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pojazd
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Wpisy
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Akcje
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => {
              const vehicle = vehicles.find(v => v.id === user.vehicle_id);
              return (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {user.full_name || user.email}
                      </div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                      {user.phone && (
                        <div className="text-sm text-gray-500">{user.phone}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                      user.role === 'ADMINISTRATOR_FLOTY' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vehicle ? (
                      <div>
                        <div>{vehicle.brand} {vehicle.model}</div>
                        <div className="text-xs text-gray-500">
                          Norma: {vehicle.norm_consumption}L/100km
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">Brak przypisania</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.entries_count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEditUser(user)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <i className="ri-edit-line"></i>
                    </button>
                    <button
                      onClick={() => showUserStats(user.id)}
                      className="text-green-600 hover:text-green-900"
                    >
                      <i className="ri-bar-chart-line"></i>
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal edycji użytkownika */}
      {isEditing && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edytuj użytkownika</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Imię i nazwisko
                </label>
                <input
                  type="text"
                  value={selectedUser.full_name || ''}
                  onChange={(e) => setSelectedUser({
                    ...selectedUser,
                    full_name: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefon
                </label>
                <input
                  type="text"
                  value={selectedUser.phone || ''}
                  onChange={(e) => setSelectedUser({
                    ...selectedUser,
                    phone: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rola
                </label>
                <select
                  value={selectedUser.role}
                  onChange={(e) => setSelectedUser({
                    ...selectedUser,
                    role: e.target.value as any
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="KIEROWCA">Kierowca</option>
                  <option value="ADMINISTRATOR_FLOTY">Administrator floty</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Przypisany pojazd
                </label>
                <select
                  value={selectedUser.vehicle_id || ''}
                  onChange={(e) => setSelectedUser({
                    ...selectedUser,
                    vehicle_id: e.target.value || null
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Brak przypisania</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.brand} {vehicle.model} ({vehicle.year}) - {vehicle.norm_consumption}L/100km
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Anuluj
              </button>
              <button
                onClick={handleSaveUser}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Zapisz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal statystyk użytkownika */}
      {userStats && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Statystyki użytkownika</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Liczba wpisów:</span>
                <span className="font-semibold">{userStats.totalEntries}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Całkowite paliwo:</span>
                <span className="font-semibold">{userStats.totalFuel} L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Całkowity dystans:</span>
                <span className="font-semibold">{userStats.totalDistance} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Średnie spalanie:</span>
                <span className="font-semibold">{userStats.avgConsumption} L/100km</span>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setUserStats(null)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
