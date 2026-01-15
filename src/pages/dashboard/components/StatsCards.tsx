
interface UserStats {
  totalEntries: number;
  averageConsumption: number;
  totalDistance: number;
  totalFuel: number;
  ranking: number;
}

interface StatsCardsProps {
  stats: UserStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Średnie spalanie</p>
            <p className="text-2xl font-bold text-gray-900">{stats.averageConsumption.toFixed(1)}</p>
            <p className="text-xs text-gray-500">l/100km</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <i className="ri-gas-station-fill text-blue-600 text-xl"></i>
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <i className="ri-arrow-down-line text-green-500 text-sm mr-1"></i>
          <span className="text-sm text-green-600">-0.3 vs poprzedni miesiąc</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Przejechane km</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalDistance.toLocaleString()}</p>
            <p className="text-xs text-gray-500">w tym miesiącu</p>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <i className="ri-roadster-fill text-green-600 text-xl"></i>
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <i className="ri-arrow-up-line text-blue-500 text-sm mr-1"></i>
          <span className="text-sm text-blue-600">+12% vs poprzedni miesiąc</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Zatankowane litry</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalFuel.toFixed(1)}</p>
            <p className="text-xs text-gray-500">w tym miesiącu</p>
          </div>
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <i className="ri-drop-fill text-orange-600 text-xl"></i>
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <i className="ri-arrow-up-line text-orange-500 text-sm mr-1"></i>
          <span className="text-sm text-orange-600">+8% vs poprzedni miesiąc</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Pozycja w rankingu</p>
            <p className="text-2xl font-bold text-gray-900">#{stats.ranking}</p>
            <p className="text-xs text-gray-500">z 1,247 kierowców</p>
          </div>
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <i className="ri-trophy-fill text-purple-600 text-xl"></i>
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <i className="ri-arrow-up-line text-green-500 text-sm mr-1"></i>
          <span className="text-sm text-green-600">+3 pozycje w górę</span>
        </div>
      </div>
    </div>
  );
}
