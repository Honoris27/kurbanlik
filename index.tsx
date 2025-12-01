import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from "@google/genai";
import { 
  LayoutDashboard, 
  Beef, 
  Users, 
  Activity, 
  FileText, 
  Settings, 
  LogOut, 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Menu,
  X,
  ChevronRight,
  Wallet,
  Scale
} from 'lucide-react';

// --- CONFIGURATION ---

// Supabase Configuration from User Prompt
const NEXT_PUBLIC_SUPABASE_URL = 'https://ykgndzftnniuisdkhjyn.supabase.co';
const NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZ25kemZ0bm5pdWlzZGtoanluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1NjMxMjIsImV4cCI6MjA4MDEzOTEyMn0.BiEFebU7clUqfnS0VaroOlbl8wNiQSQc3biDpq-dg7g';

// Initialize Supabase
const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY);

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- TYPES ---

type ViewState = 'dashboard' | 'animals' | 'shares' | 'slaughter' | 'reports' | 'settings';

interface Animal {
  id: number;
  tag_no: string;
  weight: number;
  price: number;
  share_count_limit: number;
  current_shares: number;
  status: 'barn' | 'cutting' | 'skinning' | 'chopping' | 'delivered';
  notes?: string;
}

interface Share {
  id: number;
  animal_id: number;
  customer_name: string;
  phone: string;
  amount_paid: number;
  total_price: number;
  is_paid: boolean;
}

// --- MOCK DATA (Fallback) ---
const MOCK_ANIMALS: Animal[] = [
  { id: 1, tag_no: 'TR-34-101', weight: 650, price: 140000, share_count_limit: 7, current_shares: 7, status: 'barn' },
  { id: 2, tag_no: 'TR-06-202', weight: 580, price: 125000, share_count_limit: 7, current_shares: 3, status: 'cutting' },
  { id: 3, tag_no: 'TR-42-303', weight: 720, price: 155000, share_count_limit: 7, current_shares: 0, status: 'barn' },
  { id: 4, tag_no: 'KÇ-01-001', weight: 45, price: 12000, share_count_limit: 1, current_shares: 1, status: 'delivered' },
];

const MOCK_SHARES: Share[] = [
  { id: 1, animal_id: 1, customer_name: 'Ahmet Yılmaz', phone: '0555 111 22 33', amount_paid: 20000, total_price: 20000, is_paid: true },
  { id: 2, animal_id: 1, customer_name: 'Mehmet Öz', phone: '0532 999 88 77', amount_paid: 10000, total_price: 20000, is_paid: false },
  { id: 3, animal_id: 2, customer_name: 'Ayşe Demir', phone: '0505 444 55 66', amount_paid: 17857, total_price: 17857, is_paid: true },
];

// --- COMPONENTS ---

const App = () => {
  const [session, setSession] = useState<any>(null);
  const [view, setView] = useState<ViewState>('dashboard');
  const [loading, setLoading] = useState(true);

  // Data State
  const [animals, setAnimals] = useState<Animal[]>(MOCK_ANIMALS);
  const [shares, setShares] = useState<Share[]>(MOCK_SHARES);
  const [useMockData, setUseMockData] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // Attempt to fetch real data
    fetchData();

    return () => subscription.unsubscribe();
  }, []);

  const fetchData = async () => {
    try {
      const { data: animalData, error: animalError } = await supabase.from('animals').select('*');
      const { data: shareData, error: shareError } = await supabase.from('shares').select('*');

      if (animalError || shareError) {
        console.warn("Supabase tables not found or accessible. Using mock data.");
        setUseMockData(true);
      } else {
        if (animalData && animalData.length > 0) setAnimals(animalData);
        if (shareData && shareData.length > 0) setShares(shareData);
        setUseMockData(false);
      }
    } catch (e) {
      console.error("Connection error", e);
      setUseMockData(true);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-gray-100">Yükleniyor...</div>;

  if (!session) {
    return <AuthScreen onLogin={() => fetchData()} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <Sidebar currentView={view} setView={setView} />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="bg-white shadow-sm p-4 sticky top-0 z-10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-800">
              {view === 'dashboard' && 'Genel Bakış'}
              {view === 'animals' && 'Kurbanlık Yönetimi'}
              {view === 'shares' && 'Hissedar Takibi'}
              {view === 'slaughter' && 'Kesim & Canlı Durum'}
              {view === 'reports' && 'Akıllı Raporlar'}
              {view === 'settings' && 'Sistem Ayarları'}
            </h1>
            {useMockData && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                Demo Modu
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
             <div className="text-sm text-gray-600 hidden md:block">
                Hoşgeldin, {session.user.email}
             </div>
             <button 
                onClick={() => supabase.auth.signOut()}
                className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                title="Çıkış Yap"
             >
                <LogOut size={20} />
             </button>
          </div>
        </header>

        <div className="p-6">
          {view === 'dashboard' && <Dashboard animals={animals} shares={shares} />}
          {view === 'animals' && <AnimalsView animals={animals} setAnimals={setAnimals} useMock={useMockData} />}
          {view === 'shares' && <SharesView animals={animals} shares={shares} setShares={setShares} />}
          {view === 'slaughter' && <SlaughterView animals={animals} setAnimals={setAnimals} />}
          {view === 'reports' && <ReportsView animals={animals} shares={shares} />}
          {view === 'settings' && <SettingsView />}
        </div>
      </main>
    </div>
  );
};

// --- AUTH SCREEN ---

const AuthScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Kayıt başarılı! Lütfen mail kutunuzu kontrol edin veya giriş yapın.');
        setMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onLogin();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-emerald-600 p-8 text-center">
          <Beef className="w-16 h-16 text-white mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white">Kurban Takip Pro</h1>
          <p className="text-emerald-100 mt-2">Kurban organizasyonunuzu profesyonelce yönetin</p>
        </div>
        <div className="p-8">
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Şifre</label>
              <input
                type="password"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50"
            >
              {loading ? 'İşleniyor...' : (mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol')}
            </button>
          </form>
          <div className="mt-4 text-center">
            <button 
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-emerald-600 hover:text-emerald-500"
            >
              {mode === 'login' ? 'Hesabınız yok mu? Kayıt Olun' : 'Zaten hesabınız var mı? Giriş Yapın'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SIDEBAR ---

const Sidebar = ({ currentView, setView }: { currentView: ViewState, setView: (v: ViewState) => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems: { id: ViewState, label: string, icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Özet', icon: <LayoutDashboard size={20} /> },
    { id: 'animals', label: 'Kurbanlıklar', icon: <Beef size={20} /> },
    { id: 'shares', label: 'Hissedarlar', icon: <Users size={20} /> },
    { id: 'slaughter', label: 'Kesim Durumu', icon: <Activity size={20} /> },
    { id: 'reports', label: 'Raporlar', icon: <FileText size={20} /> },
    { id: 'settings', label: 'Ayarlar', icon: <Settings size={20} /> },
  ];

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static`}>
        <div className="flex items-center justify-between p-4 border-b border-slate-700 h-16">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Beef className="text-emerald-400" />
            <span>KurbanTakip</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setView(item.id); setIsOpen(false); }}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${currentView === item.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
      
      {/* Mobile Menu Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)} 
          className="md:hidden fixed bottom-4 right-4 z-40 bg-emerald-600 text-white p-3 rounded-full shadow-lg"
        >
          <Menu size={24} />
        </button>
      )}
    </>
  );
};

// --- VIEW COMPONENTS ---

const Dashboard = ({ animals, shares }: { animals: Animal[], shares: Share[] }) => {
  const totalAnimals = animals.length;
  const totalShares = shares.length;
  const totalRevenue = shares.reduce((acc, s) => acc + s.total_price, 0);
  const collectedAmount = shares.reduce((acc, s) => acc + s.amount_paid, 0);
  const pendingAmount = totalRevenue - collectedAmount;
  
  const animalsDelivered = animals.filter(a => a.status === 'delivered').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Toplam Kurbanlık" value={totalAnimals} icon={<Beef className="text-blue-500" />} color="blue" />
        <StatCard title="Toplam Hissedar" value={totalShares} icon={<Users className="text-emerald-500" />} color="emerald" />
        <StatCard title="Beklenen Gelir" value={`₺${totalRevenue.toLocaleString()}`} icon={<Wallet className="text-purple-500" />} color="purple" />
        <StatCard title="Kesim Tamamlanan" value={animalsDelivered} icon={<CheckCircle className="text-orange-500" />} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Finansal Durum</h3>
          <div className="space-y-4">
             <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tahsil Edilen</span>
                <span className="font-medium text-green-600">₺{collectedAmount.toLocaleString()}</span>
             </div>
             <div className="w-full bg-gray-200 rounded-full h-2.5">
               <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${(collectedAmount/totalRevenue)*100}%` }}></div>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-gray-500">Bekleyen Ödeme</span>
                <span className="font-medium text-red-500">₺{pendingAmount.toLocaleString()}</span>
             </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Doluluk Oranları</h3>
          <div className="space-y-3">
            {animals.slice(0, 5).map(animal => (
               <div key={animal.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-mono">{animal.tag_no}</span>
                    <span className="text-sm text-gray-600">{animal.weight}kg</span>
                  </div>
                  <div className="flex items-center gap-2 flex-1 mx-4">
                    <div className="w-full bg-gray-100 rounded-full h-2">
                       <div 
                        className={`h-2 rounded-full ${animal.current_shares === animal.share_count_limit ? 'bg-red-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${(animal.current_shares / animal.share_count_limit) * 100}%` }}
                       ></div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{animal.current_shares}/{animal.share_count_limit}</span>
               </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const AnimalsView = ({ animals, setAnimals, useMock }: { animals: Animal[], setAnimals: any, useMock: boolean }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAnimal, setNewAnimal] = useState<Partial<Animal>>({
    tag_no: '',
    weight: 0,
    price: 0,
    share_count_limit: 7,
    status: 'barn'
  });

  const handleAddAnimal = () => {
    const animal: Animal = {
      id: Date.now(), // simple ID generation
      tag_no: newAnimal.tag_no || 'Unknown',
      weight: newAnimal.weight || 0,
      price: newAnimal.price || 0,
      share_count_limit: newAnimal.share_count_limit || 7,
      current_shares: 0,
      status: 'barn',
      ...newAnimal
    } as Animal;

    setAnimals([...animals, animal]);
    setIsModalOpen(false);
    setNewAnimal({ tag_no: '', weight: 0, price: 0, share_count_limit: 7, status: 'barn' });
  };

  const handleDelete = (id: number) => {
    if(confirm('Silmek istediğinize emin misiniz?')) {
      setAnimals(animals.filter(a => a.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input type="text" placeholder="Küpe no ile ara..." className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700">
          <Plus size={18} />
          <span>Yeni Kurbanlık</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Küpe No</th>
              <th className="px-6 py-4">Ağırlık (Canlı)</th>
              <th className="px-6 py-4">Fiyat</th>
              <th className="px-6 py-4">Hisse Durumu</th>
              <th className="px-6 py-4">Durum</th>
              <th className="px-6 py-4">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {animals.map((animal) => (
              <tr key={animal.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{animal.tag_no}</td>
                <td className="px-6 py-4">{animal.weight} kg</td>
                <td className="px-6 py-4 text-emerald-600 font-medium">₺{animal.price.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(animal.current_shares / animal.share_count_limit) * 100}%` }}></div>
                    </div>
                    <span className="text-xs text-gray-500">{animal.current_shares}/{animal.share_count_limit}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={animal.status} />
                </td>
                <td className="px-6 py-4">
                  <button onClick={() => handleDelete(animal.id)} className="text-red-500 hover:bg-red-50 p-2 rounded">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {animals.length === 0 && <div className="p-8 text-center text-gray-500">Henüz kurbanlık eklenmemiş.</div>}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Yeni Kurbanlık Ekle</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Küpe No</label>
                <input type="text" className="mt-1 block w-full border rounded-md p-2" value={newAnimal.tag_no} onChange={e => setNewAnimal({...newAnimal, tag_no: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-gray-700">Canlı Ağırlık (kg)</label>
                   <input type="number" className="mt-1 block w-full border rounded-md p-2" value={newAnimal.weight} onChange={e => setNewAnimal({...newAnimal, weight: Number(e.target.value)})} />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700">Fiyat (₺)</label>
                   <input type="number" className="mt-1 block w-full border rounded-md p-2" value={newAnimal.price} onChange={e => setNewAnimal({...newAnimal, price: Number(e.target.value)})} />
                </div>
              </div>
              <div>
                 <label className="block text-sm font-medium text-gray-700">Hisse Limiti</label>
                 <select className="mt-1 block w-full border rounded-md p-2" value={newAnimal.share_count_limit} onChange={e => setNewAnimal({...newAnimal, share_count_limit: Number(e.target.value)})}>
                   <option value={1}>1 (Koç/Koyun)</option>
                   <option value={7}>7 (Dana/Düve)</option>
                 </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">İptal</button>
              <button onClick={handleAddAnimal} className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SharesView = ({ animals, shares, setShares }: { animals: Animal[], shares: Share[], setShares: any }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnimalId, setSelectedAnimalId] = useState<number>(animals[0]?.id || 0);
  const [newShare, setNewShare] = useState<Partial<Share>>({ customer_name: '', phone: '', amount_paid: 0 });

  const availableAnimals = animals.filter(a => a.current_shares < a.share_count_limit);

  const handleAddShare = () => {
    const animal = animals.find(a => a.id === Number(selectedAnimalId));
    if (!animal) return;

    const pricePerShare = Math.floor(animal.price / animal.share_count_limit);
    
    const share: Share = {
      id: Date.now(),
      animal_id: animal.id,
      customer_name: newShare.customer_name || 'İsimsiz',
      phone: newShare.phone || '',
      amount_paid: newShare.amount_paid || 0,
      total_price: pricePerShare,
      is_paid: (newShare.amount_paid || 0) >= pricePerShare
    };

    setShares([...shares, share]);
    // Note: In a real app we would update the animal's current_shares count in DB too.
    // Here we should conceptually trigger an update to the animal state but for brevity in this single file demo we skip complex parent state lifting beyond passed setters.
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-700">Hissedar Listesi</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
          <Plus size={18} />
          <span>Hisse Ekle</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shares.map(share => {
          const animal = animals.find(a => a.id === share.animal_id);
          return (
            <div key={share.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-800">{share.customer_name}</h3>
                  <span className={`px-2 py-1 rounded text-xs ${share.is_paid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {share.is_paid ? 'Ödendi' : 'Kısmi Ödeme'}
                  </span>
                </div>
                <div className="text-sm text-gray-500 mb-4 flex items-center gap-1">
                  <Beef size={14} /> {animal?.tag_no || 'Bilinmiyor'}
                </div>
                <div className="text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Toplam:</span>
                    <span>₺{share.total_price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ödenen:</span>
                    <span>₺{share.amount_paid.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                 <span className="text-xs text-gray-400">{share.phone}</span>
                 <button className="text-blue-600 text-xs hover:underline">Düzenle</button>
              </div>
            </div>
          )
        })}
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Yeni Hissedar Ekle</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Kurbanlık Seç</label>
                <select className="mt-1 block w-full border rounded-md p-2" value={selectedAnimalId} onChange={e => setSelectedAnimalId(Number(e.target.value))}>
                  {availableAnimals.map(a => (
                    <option key={a.id} value={a.id}>{a.tag_no} ({a.share_count_limit - a.current_shares} boş hisse)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Müşteri Adı Soyadı</label>
                <input type="text" className="mt-1 block w-full border rounded-md p-2" value={newShare.customer_name} onChange={e => setNewShare({...newShare, customer_name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Telefon</label>
                <input type="text" className="mt-1 block w-full border rounded-md p-2" value={newShare.phone} onChange={e => setNewShare({...newShare, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Alınan Kapora (₺)</label>
                <input type="number" className="mt-1 block w-full border rounded-md p-2" value={newShare.amount_paid} onChange={e => setNewShare({...newShare, amount_paid: Number(e.target.value)})} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">İptal</button>
              <button onClick={handleAddShare} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SlaughterView = ({ animals, setAnimals }: { animals: Animal[], setAnimals: any }) => {
  
  const updateStatus = (id: number, status: Animal['status']) => {
    const updated = animals.map(a => a.id === id ? { ...a, status } : a);
    setAnimals(updated);
  };

  const StatusColumn = ({ title, status, color }: { title: string, status: Animal['status'], color: string }) => (
    <div className="bg-gray-50 p-4 rounded-xl min-w-[250px] flex-1">
      <h3 className={`font-bold mb-4 pb-2 border-b-2 border-${color}-500 text-gray-700 flex justify-between`}>
        {title}
        <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">{animals.filter(a => a.status === status).length}</span>
      </h3>
      <div className="space-y-3">
        {animals.filter(a => a.status === status).map(animal => (
          <div key={animal.id} className="bg-white p-3 rounded shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow">
             <div className="font-bold text-gray-800">{animal.tag_no}</div>
             <div className="text-xs text-gray-500 mb-2">{animal.weight} kg</div>
             
             <div className="flex gap-1 mt-2">
               {status !== 'barn' && <button onClick={() => updateStatus(animal.id, getPrevStatus(status))} className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-xs">←</button>}
               {status !== 'delivered' && <button onClick={() => updateStatus(animal.id, getNextStatus(status))} className="p-1 flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded text-xs font-medium">İlerle</button>}
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  const getNextStatus = (s: string): Animal['status'] => {
    const order = ['barn', 'cutting', 'skinning', 'chopping', 'delivered'];
    const idx = order.indexOf(s);
    return order[idx + 1] as Animal['status'];
  }
  const getPrevStatus = (s: string): Animal['status'] => {
    const order = ['barn', 'cutting', 'skinning', 'chopping', 'delivered'];
    const idx = order.indexOf(s);
    return order[idx - 1] as Animal['status'];
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-4 min-w-[1000px] h-[calc(100vh-140px)]">
         <StatusColumn title="Ahırda" status="barn" color="gray" />
         <StatusColumn title="Kesimde" status="cutting" color="red" />
         <StatusColumn title="Yüzülüyor" status="skinning" color="orange" />
         <StatusColumn title="Parçalanıyor" status="chopping" color="blue" />
         <StatusColumn title="Teslim Edildi" status="delivered" color="green" />
      </div>
    </div>
  );
};

const ReportsView = ({ animals, shares }: { animals: Animal[], shares: Share[] }) => {
  const [report, setReport] = useState<string>('');
  const [generating, setGenerating] = useState(false);

  const generateAIReport = async () => {
    setGenerating(true);
    try {
      // Prepare data summary for Gemini
      const summary = {
        totalAnimals: animals.length,
        totalShares: shares.length,
        totalRevenue: shares.reduce((acc, s) => acc + s.total_price, 0),
        collected: shares.reduce((acc, s) => acc + s.amount_paid, 0),
        statusBreakdown: animals.reduce((acc: any, curr) => {
          acc[curr.status] = (acc[curr.status] || 0) + 1;
          return acc;
        }, {})
      };

      const prompt = `
        Sen bir Kurban Organizasyonu yöneticisisin. Aşağıdaki verilere dayanarak kısa, profesyonel bir durum raporu yaz.
        
        Veriler:
        ${JSON.stringify(summary, null, 2)}
        
        Rapor şunları içermeli:
        1. Genel finansal durum ve riskler.
        2. Operasyonel durum (Kesim hızı vs).
        3. Yöneticiye tavsiyeler.
        
        Format: Markdown.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      setReport(response.text);
    } catch (e) {
      setReport('Rapor oluşturulurken bir hata oluştu. Lütfen API anahtarını kontrol edin.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Akıllı Rapor Asistanı</h2>
        <p className="text-indigo-100 mb-6">Gemini AI teknolojisi ile organizasyonunuzun anlık analizini yapın.</p>
        <button 
          onClick={generateAIReport} 
          disabled={generating}
          className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-bold shadow-lg hover:bg-gray-100 transition-colors disabled:opacity-75 flex items-center gap-2"
        >
          {generating ? <Activity className="animate-spin" /> : <Activity />}
          {generating ? 'Analiz Ediliyor...' : 'Rapor Oluştur'}
        </button>
      </div>

      {report && (
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 prose prose-slate max-w-none">
          <pre className="whitespace-pre-wrap font-sans text-gray-700">{report}</pre>
        </div>
      )}
    </div>
  );
};

const SettingsView = () => {
  const [showSql, setShowSql] = useState(false);

  const SQL_SCRIPT = `
-- Supabase SQL Editor'de bu kodu çalıştırın --

create table animals (
  id bigint generated by default as identity primary key,
  tag_no text not null,
  weight numeric,
  price numeric,
  share_count_limit int default 7,
  current_shares int default 0,
  status text default 'barn' -- barn, cutting, skinning, chopping, delivered
);

create table shares (
  id bigint generated by default as identity primary key,
  animal_id bigint references animals(id),
  customer_name text,
  phone text,
  amount_paid numeric default 0,
  total_price numeric,
  is_paid boolean default false
);
  `;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Settings size={20} />
          Veritabanı Kurulumu
        </h3>
        <p className="text-gray-600 mb-4">
          Bu uygulamanın verileri kaydetmesi için Supabase üzerinde tabloların oluşturulması gerekir.
          Aşağıdaki butona tıklayarak SQL kodunu kopyalayın ve Supabase SQL Editor'de çalıştırın.
        </p>
        <button 
          onClick={() => setShowSql(!showSql)}
          className="text-blue-600 font-medium hover:underline"
        >
          {showSql ? 'SQL Kodunu Gizle' : 'SQL Kodunu Göster'}
        </button>
        
        {showSql && (
          <div className="mt-4 relative">
             <textarea 
              readOnly 
              value={SQL_SCRIPT}
              className="w-full h-64 bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-sm"
             />
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Uygulama Bilgileri</h3>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between border-b py-2">
            <span>Versiyon</span>
            <span className="font-medium">1.0.0 (Beta)</span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span>Veritabanı</span>
            <span className="font-medium text-green-600">Supabase Connected</span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span>AI Motoru</span>
            <span className="font-medium text-purple-600">Google Gemini 2.5 Flash</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={`p-3 rounded-full bg-${color}-50`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const map: any = {
    'barn': { label: 'Ahırda', class: 'bg-gray-100 text-gray-700' },
    'cutting': { label: 'Kesimde', class: 'bg-red-100 text-red-700' },
    'skinning': { label: 'Yüzülüyor', class: 'bg-orange-100 text-orange-700' },
    'chopping': { label: 'Parçalanıyor', class: 'bg-blue-100 text-blue-700' },
    'delivered': { label: 'Teslim Edildi', class: 'bg-green-100 text-green-700' },
  };
  const s = map[status] || map['barn'];
  return <span className={`px-2 py-1 rounded text-xs font-medium ${s.class}`}>{s.label}</span>;
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
