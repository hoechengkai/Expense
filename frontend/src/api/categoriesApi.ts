import client from './client';
import { Category } from '../types/category';

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const { data, error } = await client
      .from('categories')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data as Category[];
  },

  create: async (payload: { name: string; icon?: string; color?: string }) => {
    const { data: { user } } = await client.auth.getUser();
    const { data, error } = await client
      .from('categories')
      .insert({ ...payload, user_id: user!.id })
      .select()
      .single();
    if (error) throw error;
    return data as Category;
  },

  remove: async (id: string) => {
    const { error } = await client.from('categories').delete().eq('id', id);
    if (error) throw error;
  },
};