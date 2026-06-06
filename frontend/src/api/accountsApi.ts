import client from './client';
import { Account } from '../types/account';

export const accountsApi = {
  getAll: async (): Promise<Account[]> => {
    const { data, error } = await client
      .from('accounts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Account[];
  },

  create: async (payload: { name: string; type: string; balance: number }) => {
    const { data: { user } } = await client.auth.getUser();
    const { data, error } = await client
      .from('accounts')
      .insert({ ...payload, user_id: user!.id })
      .select()
      .single();
    if (error) throw error;
    return data as Account;
  },
};