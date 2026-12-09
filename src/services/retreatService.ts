import { supabase } from '../supabase';

export interface Guest {
  id: string;
  name: string;
  email: string;
  status: string;
  dietaryNotes?: string;
  roomAllocation?: string;
  totalAmount?: number;
  amountPaid?: number;
  remainingBalance?: number;
  phone?: string;
  notes?: string;
  stripePaymentId?: string;
}

export interface Retreat {
  id: string;
  title: string;
  date: string;
  location: string;
  capacity: number;
  enrolled: number;
  status: 'active' | 'draft' | 'completed';
  price: string;
  img: string;
  user_id?: string;
  organiserEmail?: string;
}

export const retreatService = {
  async getRetreats(): Promise<Retreat[]> {
    try {
      const { data, error } = await supabase
        .from('retreats')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        localStorage.setItem('cached_supabase_retreats', JSON.stringify(data));
        const local = localStorage.getItem('local_only_retreats');
        const localArray = local ? JSON.parse(local) : [];
        return [...localArray, ...data] as Retreat[];
      }
      console.warn('Database error fetching retreats, loading from cache:', error);
    } catch (err) {
      console.warn('Exception fetching retreats, loading from cache:', err);
    }

    const cached = localStorage.getItem('cached_supabase_retreats');
    const cachedArray = cached ? JSON.parse(cached) : [];
    const local = localStorage.getItem('local_only_retreats');
    const localArray = local ? JSON.parse(local) : [];

    if (cachedArray.length === 0 && localArray.length === 0) {
      // Return high-quality initial seed retreats when offline/sandbox is first loaded
      const defaults: Retreat[] = [
        {
          id: 'rt-amalfi',
          title: 'Amalfi Coast Sanctuary',
          location: 'Amalfi Coast, Italy',
          date: '12 - 18 June 2026',
          capacity: 12,
          enrolled: 8,
          status: 'active',
          price: '£2,400',
          img: 'https://images.unsplash.com/photo-1544161515-4ae6ce6ca8b8?auto=format&fit=crop&q=80&w=800'
        },
        {
          id: 'rt-ibiza',
          title: 'Ibiza Sound & Soul Retreat',
          location: 'Ibiza, Spain',
          date: '05 - 11 July 2026',
          capacity: 15,
          enrolled: 11,
          status: 'active',
          price: '£1,800',
          img: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&q=80&w=800'
        },
        {
          id: 'rt-kyoto',
          title: 'Kyoto Zen Detox Sanctuary',
          location: 'Kyoto, Japan',
          date: '14 - 20 September 2026',
          capacity: 10,
          enrolled: 4,
          status: 'active',
          price: '£3,200',
          img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800'
        }
      ];
      localStorage.setItem('local_only_retreats', JSON.stringify(defaults));
      return defaults;
    }

    return [...localArray, ...cachedArray] as Retreat[];
  },

  async createRetreat(retreat: Omit<Retreat, 'id'>): Promise<Retreat> {
    try {
      const { data, error } = await supabase
        .from('retreats')
        .insert([retreat])
        .select()
        .single();

      if (!error && data) {
        return data as Retreat;
      }
      console.warn('Could not insert retreat into database, fallback to localStorage saving:', error);
    } catch (err) {
      console.warn('Exception during database insert, fallback to localStorage saving:', err);
    }

    const localInput = localStorage.getItem('local_only_retreats');
    const localArray = localInput ? JSON.parse(localInput) : [];
    const newLocalRetreat: Retreat = {
      ...retreat,
      id: `rt-local-${Date.now()}`
    };
    localArray.unshift(newLocalRetreat);
    localStorage.setItem('local_only_retreats', JSON.stringify(localArray));
    return newLocalRetreat;
  },

  async updateRetreat(id: string, updates: Partial<Retreat>): Promise<Retreat> {
    try {
      const { data, error } = await supabase
        .from('retreats')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        return data as Retreat;
      }
      console.warn('Database update failed, updating local copy:', error);
    } catch (err) {
      console.warn('Database update exception, updating local copy:', err);
    }

    const localInput = localStorage.getItem('local_only_retreats');
    if (localInput) {
      const localArray = JSON.parse(localInput) as Retreat[];
      const idx = localArray.findIndex(r => r.id === id);
      if (idx !== -1) {
        localArray[idx] = { ...localArray[idx], ...updates };
        localStorage.setItem('local_only_retreats', JSON.stringify(localArray));
        return localArray[idx];
      }
    }

    const cachedInput = localStorage.getItem('cached_supabase_retreats');
    if (cachedInput) {
      const cachedArray = JSON.parse(cachedInput) as Retreat[];
      const idx = cachedArray.findIndex(r => r.id === id);
      if (idx !== -1) {
        cachedArray[idx] = { ...cachedArray[idx], ...updates };
        localStorage.setItem('cached_supabase_retreats', JSON.stringify(cachedArray));
        return cachedArray[idx];
      }
    }

    return { id, ...updates } as Retreat;
  },

  async deleteRetreat(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('retreats')
        .delete()
        .eq('id', id);

      if (!error) {
        const cachedInput = localStorage.getItem('cached_supabase_retreats');
        if (cachedInput) {
          const cachedArray = JSON.parse(cachedInput) as Retreat[];
          localStorage.setItem('cached_supabase_retreats', JSON.stringify(cachedArray.filter(r => r.id !== id)));
        }
      }
      console.warn('Database delete skipped or failed, processing local copy:', error);
    } catch (err) {
      console.warn('Database delete exception, processing local copy:', err);
    }

    const localInput = localStorage.getItem('local_only_retreats');
    if (localInput) {
      const localArray = JSON.parse(localInput) as Retreat[];
      localStorage.setItem('local_only_retreats', JSON.stringify(localArray.filter(r => r.id !== id)));
    }
  }
};
