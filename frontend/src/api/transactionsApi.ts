import client from './client';
import { Transaction, TransactionPage } from '../types/transaction';

export const transactionsApi = {
  getAll: async (
    page = 0,
    size = 20,
    startDate?: string,
    endDate?: string,
    categories?: string[],
    search?: string,
  ): Promise<TransactionPage> => {
    let query = client
      .from('transactions')
      .select('*', { count: 'exact' })
      .order('date', { ascending: false })
      .order('id', { ascending: false })
      .range(page * size, (page + 1) * size - 1);

    if (startDate && endDate) {
      query = query.gte('date', startDate).lte('date', endDate);
    }

    if (categories && categories.length > 0) {
      query = query.in('category', categories);
    }

    if (search && search.trim().length > 0) {
      query = query.or(`title.ilike.%${search.trim()}%,description.ilike.%${search.trim()}%`);
    }

    const { data, count, error } = await query;
    if (error) throw error;

    return {
      data: data as Transaction[],
      page,
      size,
      totalElements: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / size),
    };
  },

  create: async (payload: {
    title: string;
    amount: number;
    description: string;
    date: Date;
    category: string;
    type: string;
  }) => {
    const { data: { user } } = await client.auth.getUser();
    const { data, error } = await client
      .from('transactions')
      .insert({ ...payload, user_id: user!.id })
      .select()
      .single();
    if (error) throw error;
    return data as Transaction;
  },

  remove: async (id: string) => {
    const { error } = await client.from('transactions').delete().eq('id', id);
    if (error) throw error;
  },

  getById: async (id: string) => {
    const { data, error } = await client
      .from('transactions')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Transaction;
  },

  update: async (id: string, payload: {
    title: string;
    amount: number;
    description: string;
    date: Date;
    category: string;
    type: string;
  }) => {
    const { data, error } = await client
      .from('transactions')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Transaction;
  },
};