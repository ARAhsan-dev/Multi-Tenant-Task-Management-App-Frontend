import { useQuery } from '@tanstack/react-query'
import { usersAPI } from '@/api'
import { QUERY_KEYS } from '@/constants'
import { useAuth } from '@/context/AuthContext'

// Fetch a single user by ID
export function useUser(userId) {
  return useQuery({
    queryKey:  [QUERY_KEYS.user, userId],
    queryFn:   () => usersAPI.get(userId).then((r) => r.data),
    enabled:   !!userId,
    staleTime: 5 * 60 * 1000, // 5 min
  })
}

// Fetch all users in the current tenant
// Backend doesn't have a list-users endpoint, so we get
// the current user's tenant users via tasks assignees
// We store tenant users in a simple query using the current user
export function useTenantUsers() {
  const { user } = useAuth()

  return useQuery({
    queryKey:  [QUERY_KEYS.users, user?.tenant_id],
    queryFn:   async () => {
      // Get tasks to extract unique assignees within tenant
      // This is a workaround since there's no GET /users endpoint
      // You can add one to the backend later
      const res = await usersAPI.getTasks(user.id)
      return res.data
    },
    enabled:   !!user,
    staleTime: 5 * 60 * 1000,
  })
}