import client from './client';
import { Category } from '../types/category';

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const { data: { user } } = await client.auth.getUser();
    const { data, error } = await client
      .from('categories')
      .select('*')
      .or(`user_id.eq.${user!.id},user_id.is.null`)
      .order('name', { ascending: true });
    if (error) throw error;
    return data as Category[];
  },

  create: async (payload: { name: string; icon?: string; color?: string; type: "EXPENSE" | "INCOME" }) => {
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

  toggleHidden: async (id: string, hidden: boolean): Promise<void> => {
    const { error } = await client
      .from("categories")
      .update({ hidden })
      .eq("id", id);

    if (error) throw error;
  },
};