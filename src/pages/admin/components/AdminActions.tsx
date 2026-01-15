
import { useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function AdminActions() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleClearOldEntries = async () => {
    if (!confirm('Czy na pewno chcesz usunąć wpisy starsze niż 1 rok?')) {
      return;
    }

    setLoading(true);
    try {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

      const { error } = await supabase
        .from('fuel_entries')
        .delete()
        .lt('created_at', oneYearAgo.toISOString());

      if (error) throw error;

      setMessage('Stare wpisy zostały usunięte');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Błąd:', error);
      setMessage('Błąd podczas usuwania wpisów');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    setLoading(true);
    try {
      const { data: entries } = await supabase
        .from('fuel_entries')
        .select('*')
        .order('created_at', { ascending: false });

      if (entries) {
        const csv = [
          'Data,Użytkownik,Przebieg,Paliwo,Cena,Spalanie',
          ...entries.map(entry => 
            `${entry.date},${entry.user_id},${entry.odometer_reading},${entry.fuel_amount},${entry.fuel_price},${entry.fuel_consumption || ''}`
          )
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fuel_entries_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        setMessage('Dane zostały wyeksportowane');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Błąd:', error);
      setMessage('Błąd podczas eksportu danych');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const actions = [
    {
      title: 'Eksportuj dane',
      description: 'Pobierz wszystkie wpisy tankowania jako plik CSV',
      icon: 'ri-download-line',
      color: 'bg-blue-500 hover:bg-blue-600',
      action: handleExportData
    },
    {
      title: 'Wyczyść stare wpisy',
      description: 'Usuń wpisy starsze niż 1 rok',
      icon: 'ri-delete-bin-line',
      color: 'bg-red-500 hover:bg-red-600',
      action: handleClearOldEntries
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-6">Akcje administratora</h3>
      
      {message && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {actions.map((action, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className={`${action.color.split(' ')[0]} rounded-lg p-2 flex-shrink-0`}>
                <i className={`${action.icon} text-white`}></i>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-gray-900">{action.title}</h4>
                <p className="text-sm text-gray-500 mt-1">{action.description}</p>
                <button
                  onClick={action.action}
                  disabled={loading}
                  className={`mt-3 ${action.color} text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 whitespace-nowrap cursor-pointer`}
                >
                  {loading ? 'Przetwarzanie...' : 'Wykonaj'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <i className="ri-information-line text-yellow-600 mt-0.5"></i>
          <div>
            <h4 className="text-sm font-medium text-yellow-800">Informacja</h4>
            <p className="text-sm text-yellow-700 mt-1">
              Wszystkie akcje są nieodwracalne. Upewnij się, że chcesz je wykonać.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
