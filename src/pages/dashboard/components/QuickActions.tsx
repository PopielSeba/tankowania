
import { useNavigate } from 'react-router-dom';

export default function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'Dodaj tankowanie',
      description: 'Zarejestruj nowe tankowanie z zdjęciami',
      icon: 'ri-add-circle-fill',
      color: 'blue',
      action: () => navigate('/add-entry')
    },
    {
      title: 'Zobacz statystyki',
      description: 'Przejrzyj wykresy i analizy spalania',
      icon: 'ri-bar-chart-fill',
      color: 'green',
      action: () => navigate('/statistics')
    },
    {
      title: 'Sprawdź ranking',
      description: 'Zobacz swoją pozycję wśród kierowców',
      icon: 'ri-trophy-fill',
      color: 'purple',
      action: () => navigate('/ranking')
    },
    {
      title: 'Ustawienia pojazdu',
      description: 'Zarządzaj danymi swojego samochodu',
      icon: 'ri-car-fill',
      color: 'orange',
      action: () => navigate('/vehicle')
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
      green: 'bg-green-100 text-green-600 hover:bg-green-200',
      purple: 'bg-purple-100 text-purple-600 hover:bg-purple-200',
      orange: 'bg-orange-100 text-orange-600 hover:bg-orange-200'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Szybkie akcje</h3>
      </div>

      <div className="p-6 space-y-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="w-full p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${getColorClasses(action.color)}`}>
                <i className={`${action.icon} text-lg`}></i>
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 group-hover:text-gray-700">
                  {action.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {action.description}
                </p>
              </div>
              <i className="ri-arrow-right-line text-gray-400 group-hover:text-gray-600 transition-colors"></i>
            </div>
          </button>
        ))}
      </div>

      <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
        <div className="text-center">
          <h4 className="font-medium text-gray-900 mb-2">Potrzebujesz pomocy?</h4>
          <p className="text-sm text-gray-600 mb-4">
            Sprawdź nasz przewodnik dla nowych użytkowników
          </p>
          <button 
            onClick={() => navigate('/help')}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium text-sm whitespace-nowrap cursor-pointer"
          >
            Centrum pomocy
          </button>
        </div>
      </div>
    </div>
  );
}
