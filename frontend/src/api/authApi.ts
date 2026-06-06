import client from './client';

export const authApi = {
  login: async (email: string, password: string) => {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  register: async (name: string, email: string, password: string) => {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw error;
    return data;
  },

  logout: async () => {
    const { error } = await client.auth.signOut();
    if (error) throw error;
  },

  getSession: async () => {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  },
};