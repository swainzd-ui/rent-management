import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import type { Tenant } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const useTenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchTenants = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          *,
          houses (
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTenants(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const addTenant = async (tenant: Omit<Tenant, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('tenants')
        .insert([{ ...tenant, user_id: user.id }])
        .select();

      if (error) throw error;
      await fetchTenants(); // Refresh to get joined house name
      return data[0];
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateTenant = async (id: string, updates: Partial<Omit<Tenant, 'id' | 'user_id' | 'created_at'>>) => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      await fetchTenants(); // Refresh to get joined house name
      return data[0];
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteTenant = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tenants')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTenants(tenants.filter((t) => t.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return { tenants, loading, error, addTenant, updateTenant, deleteTenant, refreshTenants: fetchTenants };
};
