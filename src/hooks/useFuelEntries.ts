
import { useState, useEffect } from 'react';
import { supabase, FuelEntry, UserStats } from '../lib/supabase';
import { useAuth } from './useAuth';

export function useFuelEntries() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<FuelEntry[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalEntries: 0,
    averageConsumption: 0,
    totalDistance: 0,
    totalFuel: 0,
    ranking: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('fuel_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;

      setEntries(data || []);
      calculateStats(data || []);
    } catch (error) {
      console.error('Błąd podczas pobierania wpisów:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (entries: FuelEntry[]) => {
    if (entries.length === 0) {
      setStats({
        totalEntries: 0,
        averageConsumption: 0,
        totalDistance: 0,
        totalFuel: 0,
        ranking: 0
      });
      return;
    }

    const totalDistance = entries.reduce((sum, entry) => sum + entry.kilometers, 0);
    const totalFuel = entries.reduce((sum, entry) => sum + entry.liters, 0);
    const averageConsumption = entries.reduce((sum, entry) => sum + entry.consumption, 0) / entries.length;

    setStats({
      totalEntries: entries.length,
      averageConsumption: Number(averageConsumption.toFixed(1)),
      totalDistance: Number(totalDistance.toFixed(0)),
      totalFuel: Number(totalFuel.toFixed(1)),
      ranking: Math.floor(Math.random() * 100) + 1 // Tymczasowy ranking
    });
  };

  const addEntry = async (entryData: {
    kilometers: number;
    liters: number;
    notes?: string;
    odometerPhotoUrl?: string;
    fuelPhotoUrl?: string;
  }) => {
    if (!user) throw new Error('Użytkownik nie jest zalogowany');

    const { data, error } = await supabase
      .from('fuel_entries')
      .insert([
        {
          user_id: user.id,
          kilometers: entryData.kilometers,
          liters: entryData.liters,
          notes: entryData.notes,
          odometer_photo_url: entryData.odometerPhotoUrl,
          fuel_photo_url: entryData.fuelPhotoUrl,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    await fetchEntries(); // Odśwież listę
    return data;
  };

  const uploadPhoto = async (file: File, type: 'odometer' | 'fuel'): Promise<string> => {
    if (!user) throw new Error('Użytkownik nie jest zalogowany');

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${type}_${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('fuel-photos')
      .upload(fileName, file);

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('fuel-photos')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  useEffect(() => {
    fetchEntries();
  }, [user]);

  return {
    entries,
    stats,
    loading,
    addEntry,
    uploadPhoto,
    refetch: fetchEntries,
  };
}
