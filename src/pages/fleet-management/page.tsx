import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import Header from './components/Header';
import VehicleManagement from './components/VehicleManagement';
import DriverAssignments from './components/DriverAssignments';
import FleetStats from './components/FleetStats';

export default function FleetManagementPage() {
  const { user, loading, roleLoading, isAdmin, userRole } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('vehicles');

  useEffect(() => {
    // Poczekaj aż rola się załaduje
    if (!loading && !roleLoading) {
      if (!user) {
        navigate('/');
        return;
      }
      
      if (!isAdmin()) {
        // Przekieruj do panelu użytkownika jeśli nie ma uprawnień
        navigate('/dashboard');
        return;
      }
    }
  }, [user, loading, roleLoading, isAdmin, navigate]);

  // Pokaż loader podczas ładowania użytkownika lub roli
  if (loading || roleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-steering-2-line text-red-600 text-2xl"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Brak dostępu</h2>
          <p className="text-gray-600 mb-4">
            Nie masz uprawnień do zarządzania flotą.
            <br />
            Wymagana rola: ADMIN lub ADMINISTRATOR FLOTY
            <br />
            Twoja rola: {userRole || 'KIEROWCA'}
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            Powrót do panelu użytkownika
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Informacja o roli */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <i className="ri-steering-2-line text-white"></i>
            </div>
            <div className="ml-3">
              <p className="text-blue-800 font-medium">Zarządzanie Flotą</p>
              <p className="text-blue-600 text-sm">Zalogowany jako: {userRole}</p>
            </div>
          </div>
        </div>

        {/* Nawigacja zakładek */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('vehicles')}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer whitespace-nowrap ${
                  activeTab === 'vehicles'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-car-line mr-2"></i>
                Pojazdy
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer whitespace-nowrap ${
                  activeTab === 'assignments'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-user-settings-line mr-2"></i>
                Przypisania kierowców
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer whitespace-nowrap ${
                  activeTab === 'stats'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-bar-chart-line mr-2"></i>
                Statystyki floty
              </button>
            </nav>
          </div>
        </div>

        {/* Zawartość zakładek */}
        <div className="space-y-6">
          {activeTab === 'vehicles' && <VehicleManagement />}
          {activeTab === 'assignments' && <DriverAssignments />}
          {activeTab === 'stats' && <FleetStats />}
        </div>
      </div>
    </div>
  );
}