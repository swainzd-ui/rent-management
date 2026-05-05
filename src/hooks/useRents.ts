import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import type { Rent } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const useRents = () => {
  const [rents, setRents] = useState<Rent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchRents = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rents')
        .select(`
          *,
          tenants (
            name,
            room_number
          )
        `)
        .order('payment_date', { ascending: false });

      if (error) throw error;
      
      // Map 'month' from DB to 'paid_for_month' in UI
      const mappedData = (data || []).map((r: any) => ({
        ...r,
        paid_for_month: r.month
      }));
      
      setRents(mappedData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRents();
  }, [fetchRents]);

  const addRent = async (rent: Omit<Rent, 'id' | 'user_id'>) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('rents')
        .insert([{ 
          tenant_id: rent.tenant_id,
          month: rent.paid_for_month, // Map paid_for_month back to 'month' column
          amount_paid: rent.amount_paid,
          payment_date: rent.payment_date,
          status: rent.status,
          type: rent.type,
          notes: rent.notes,
          user_id: user.id
        }])
        .select();

      if (error) throw error;
      await fetchRents(); // Refresh to get joined tenant data and consistent mapping
      return data[0];
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateRentStatus = async (id: string, status: 'paid' | 'pending') => {
    try {
      const { error } = await supabase
        .from('rents')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      setRents(rents.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteRent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('rents')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setRents(rents.filter((r) => r.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return { rents, loading, error, addRent, updateRentStatus, deleteRent, refreshRents: fetchRents };
};
