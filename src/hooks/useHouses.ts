import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import type { House } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const useHouses = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchHouses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('houses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHouses(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHouses();
  }, [fetchHouses]);

  const addHouse = async (house: Omit<House, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('houses')
        .insert([{ ...house, user_id: user.id }])
        .select();

      if (error) throw error;
      if (data) setHouses([data[0], ...houses]);
      return data[0];
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateHouse = async (id: string, updates: Partial<Omit<House, 'id' | 'user_id' | 'created_at'>>) => {
    try {
      const { data, error } = await supabase
        .from('houses')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      setHouses(houses.map((h) => (h.id === id ? { ...h, ...data[0] } : h)));
      return data[0];
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteHouse = async (id: string) => {
    try {
      const { error } = await supabase
        .from('houses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setHouses(houses.filter((h) => h.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return { houses, loading, error, addHouse, updateHouse, deleteHouse, refreshHouses: fetchHouses };
};
