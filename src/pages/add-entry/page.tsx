
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useFuelEntries } from '../../hooks/useFuelEntries';
import Header from '../dashboard/components/Header';

interface FormData {
  kilometers: string;
  liters: string;
  odometerPhoto: File | null;
  fuelPhoto: File | null;
  notes: string;
}

export default function AddEntry() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { addEntry, uploadPhoto } = useFuelEntries();
  const [formData, setFormData] = useState<FormData>({
    kilometers: '',
    liters: '',
    odometerPhoto: null,
    fuelPhoto: null,
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [odometerPreview, setOdometerPreview] = useState<string>('');
  const [fuelPreview, setFuelPreview] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'odometer' | 'fuel') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (type === 'odometer') {
          setOdometerPreview(result);
          setFormData(prev => ({ ...prev, odometerPhoto: file }));
        } else {
          setFuelPreview(result);
          setFormData(prev => ({ ...prev, fuelPhoto: file }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let odometerPhotoUrl = '';
      let fuelPhotoUrl = '';

      // Prześlij zdjęcia jeśli zostały wybrane
      if (formData.odometerPhoto) {
        odometerPhotoUrl = await uploadPhoto(formData.odometerPhoto, 'odometer');
      }

      if (formData.fuelPhoto) {
        fuelPhotoUrl = await uploadPhoto(formData.fuelPhoto, 'fuel');
      }

      // Zapisz wpis do bazy danych
      await addEntry({
        kilometers: parseFloat(formData.kilometers),
        liters: parseFloat(formData.liters),
        notes: formData.notes || undefined,
        odometerPhotoUrl: odometerPhotoUrl || undefined,
        fuelPhotoUrl: fuelPhotoUrl || undefined,
      });

      navigate('/dashboard');
    } catch (error: any) {
      setError(error.message || 'Wystąpił błąd podczas zapisywania');
    } finally {
      setLoading(false);
    }
  };

  const calculateConsumption = () => {
    const km = parseFloat(formData.kilometers);
    const liters = parseFloat(formData.liters);
    if (km > 0 && liters > 0) {
      return (liters / km * 100).toFixed(1);
    }
    return '0.0';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4 cursor-pointer"
          >
            <i className="ri-arrow-left-line mr-2"></i>
            Powrót do panelu
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dodaj nowe tankowanie</h1>
          <p className="text-gray-600">Zarejestruj swoje tankowanie z dokładnymi danymi</p>
        </div>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="space-y-6">
                {/* Zdjęcie licznika */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zdjęcie licznika kilometrów (opcjonalne)
                  </label>
                  <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    {odometerPreview ? (
                      <div className="relative">
                        <img 
                          src={odometerPreview} 
                          alt="Podgląd licznika" 
                          className="max-h-48 mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setOdometerPreview('');
                            setFormData(prev => ({ ...prev, odometerPhoto: null }));
                          }}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </div>
                    ) : (
                      <div>
                        <i className="ri-camera-line text-4xl text-gray-400 mb-4"></i>
                        <p className="text-gray-600 mb-2">Kliknij aby dodać zdjęcie licznika</p>
                        <p className="text-sm text-gray-500">PNG, JPG do 10MB</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, 'odometer')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                  </div>
                </div>

                {/* Przejechane kilometry */}
                <div>
                  <label htmlFor="kilometers" className="block text-sm font-medium text-gray-700 mb-2">
                    Przejechane kilometry *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      id="kilometers"
                      name="kilometers"
                      value={formData.kilometers}
                      onChange={handleInputChange}
                      placeholder="np. 450"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      required
                    />
                    <span className="absolute right-3 top-3 text-gray-500 text-sm">km</span>
                  </div>
                </div>

                {/* Zdjęcie dystrybutora */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zdjęcie dystrybutora paliwa (opcjonalne)
                  </label>
                  <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    {fuelPreview ? (
                      <div className="relative">
                        <img 
                          src={fuelPreview} 
                          alt="Podgląd dystrybutora" 
                          className="max-h-48 mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setFuelPreview('');
                            setFormData(prev => ({ ...prev, fuelPhoto: null }));
                          }}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </div>
                    ) : (
                      <div>
                        <i className="ri-gas-station-line text-4xl text-gray-400 mb-4"></i>
                        <p className="text-gray-600 mb-2">Kliknij aby dodać zdjęcie dystrybutora</p>
                        <p className="text-sm text-gray-500">PNG, JPG do 10MB</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, 'fuel')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                  </div>
                </div>

                {/* Zatankowane litry */}
                <div>
                  <label htmlFor="liters" className="block text-sm font-medium text-gray-700 mb-2">
                    Zatankowane litry *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      id="liters"
                      name="liters"
                      value={formData.liters}
                      onChange={handleInputChange}
                      placeholder="np. 32.5"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      required
                    />
                    <span className="absolute right-3 top-3 text-gray-500 text-sm">l</span>
                  </div>
                </div>

                {/* Notatki */}
                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Notatki (opcjonalne)
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Dodatkowe informacje o tankowaniu..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.notes.length}/500 znaków</p>
                </div>

                {/* Przyciski */}
                <div className="flex space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium whitespace-nowrap cursor-pointer"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !formData.kilometers || !formData.liters}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium whitespace-nowrap cursor-pointer"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Zapisywanie...
                      </div>
                    ) : (
                      'Zapisz tankowanie'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Panel podglądu */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Podgląd spalania</h3>
              
              {formData.kilometers && formData.liters ? (
                <div className="space-y-4">
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Obliczone spalanie</p>
                    <p className="text-3xl font-bold text-blue-600">{calculateConsumption()}</p>
                    <p className="text-sm text-gray-600">l/100km</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kilometry:</span>
                      <span className="font-medium">{formData.kilometers} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Paliwo:</span>
                      <span className="font-medium">{formData.liters} l</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="ri-calculator-line text-4xl text-gray-300 mb-4"></i>
                  <p className="text-gray-500">Wprowadź dane aby zobaczyć spalanie</p>
                </div>
              )}
            </div>

            <div className="bg-blue-50 rounded-xl p-6">
              <h4 className="font-semibold text-blue-900 mb-3">💡 Wskazówki</h4>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>• Rób zdjęcia w dobrym oświetleniu</li>
                <li>• Upewnij się, że cyfry są wyraźnie widoczne</li>
                <li>• Tankuj do pełna dla dokładnych pomiarów</li>
                <li>• Dodawaj notatki o warunkach jazdy</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
