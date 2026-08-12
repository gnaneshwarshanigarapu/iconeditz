import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { supabase } from '../utils/supabase'

export const useOrders = () =>
  useQuery({
    queryKey: ['adminCanonicalOrdersList'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/orders')
        if (Array.isArray(res?.orders)) return res.orders
        if (Array.isArray(res?.data)) return res.data
      } catch (err) {
        console.warn('[useOrders] Backend API fallback to Supabase client:', err.message)
      }

      // Fallback query directly from Supabase client
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, products(*)), products(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  })
