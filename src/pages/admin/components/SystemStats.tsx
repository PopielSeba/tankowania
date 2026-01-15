
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface SystemStats {
  totalUsers: number;
  totalEntries: number;
  totalFuelConsumed: number;
  averageConsumption: number;
}

export default function SystemStats() {
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalEntries: 0,
    totalFuelConsumed: 0,
    averageConsumption: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Pobierz liczbę użytkowników
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Pobierz statystyki wpisów
      const { data: entriesData, count: entriesCount } = await supabase
        .from('fuel_entries')
        .select('fuel_amount, fuel_consumption', { count: 'exact' });

      const totalFuel = entriesData?.reduce((sum, entry) => sum + (entry.fuel_amount || 0), 0) || 0;
      const avgConsumption = entriesData?.length 
        ? entriesData.reduce((sum, entry) => sum + (entry.fuel_consumption || 0), 0) / entriesData.length
        : 0;

      setStats({
        totalUsers: usersCount || 0,
        totalEntries: entriesCount || 0,
        totalFuelConsumed: totalFuel,
        averageConsumption: avgConsumption
      });
    } catch (error) {
      console.error('Błąd podczas pobierania statystyk:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: 'Użytkownicy',
      value: stats.totalUsers,
      icon: 'ri-user-line',
      color: 'bg-blue-500'
    },
    {
      title: 'Wpisy tankowania',
      value: stats.totalEntries,
      icon: 'ri-file-list-line',
      color: 'bg-green-500'
    },
    {
      title: 'Paliwo (L)',
      value: stats.totalFuelConsumed.toFixed(1),
      icon: 'ri-drop-line',
      color: 'bg-yellow-500'
    },
    {
      title: 'Śr. spalanie (L/100km)',
      value: stats.averageConsumption.toFixed(1),
      icon: 'ri-speed-line',
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`${stat.color} rounded-lg p-3 mr-4`}>
              <i className={`${stat.icon} text-white text-xl`}></i>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
