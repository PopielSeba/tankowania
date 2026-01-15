import { FuelEntry } from '../../../lib/supabase';

interface RecentEntriesProps {
  entries: FuelEntry[];
}

export default function RecentEntries({ entries }: RecentEntriesProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Ostatnie tankowania</h2>
      </div>
      
      <div className="p-6">
        {entries.length === 0 ? (
          <div className="text-center py-8">
            <i className="ri-gas-station-line text-4xl text-gray-300 mb-4"></i>
            <p className="text-gray-500 mb-4">Brak wpisów tankowania</p>
            <p className="text-sm text-gray-400">Dodaj swoje pierwsze tankowanie aby zobaczyć statystyki</p>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="ri-gas-station-fill text-blue-600"></i>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{formatDate(entry.date)}</p>
                    <p className="text-sm text-gray-500">
                      {entry.kilometers} km • {entry.liters} l
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{entry.consumption.toFixed(1)} l/100km</p>
                  <p className="text-sm text-gray-500">Spalanie</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
