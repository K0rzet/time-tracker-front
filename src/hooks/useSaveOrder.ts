import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import { api } from '../services/api'

export function useSaveOrder(path: string, queryKey: QueryKey) {
  const queryClient = useQueryClient()
  return async (ids: string[]) => {
    // The list keeps the optimistic order until the authoritative refresh finishes.
    try {
      await api.put(`/ordering/${path}`, { ids })
    } finally {
      await queryClient.invalidateQueries({ queryKey })
    }
  }
}
