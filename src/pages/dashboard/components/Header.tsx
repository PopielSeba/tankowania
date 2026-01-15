import { useAuth } from '../../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Header() {
  const { user, signOut, isAdmin, userRole, roleLoading } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <i className="ri-gas-station-fill text-white text-lg"></i>
              </div>
            </div>
            <div className="ml-3">
              <h1 className="text-xl font-semibold text-gray-900">FuelTracker</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Ikona zarządzania flotą - dla ADMIN i ADMINISTRATOR FLOTY */}
            {!roleLoading && isAdmin() && (
              <button
                onClick={() => navigate('/fleet-management')}
                className="text-gray-600 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 flex items-center justify-center cursor-pointer"
                title={`Zarządzanie flotą (${userRole})`}
              >
                <i className="ri-steering-2-line text-xl"></i>
              </button>
            )}

            {/* Ikona administratora - tylko dla ADMIN i ADMINISTRATOR FLOTY */}
            {!roleLoading && isAdmin() && (
              <button
                onClick={() => navigate('/admin')}
                className="text-gray-600 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 flex items-center justify-center cursor-pointer"
                title={`Panel administratora (${userRole})`}
              >
                <i className="ri-shield-user-line text-xl"></i>
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 cursor-pointer"
              >
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-white"></i>
                </div>
                <span className="hidden sm:block font-medium">{user?.email}</span>
                <i className="ri-arrow-down-s-line"></i>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                  <div className="px-4 py-2 text-sm text-gray-500 border-b">
                    Rola: {roleLoading ? 'Ładowanie...' : (userRole || 'KIEROWCA')}
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    <i className="ri-logout-box-line mr-2"></i>
                    Wyloguj się
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
