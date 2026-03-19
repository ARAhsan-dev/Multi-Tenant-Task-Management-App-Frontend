import { useState, useCallback, useMemo } from 'react'

const DEFAULT_FILTERS = {
  search:      '',
  status:      '',
  priority:    '',
  assignee_id: '',
  due_start:   '',
  due_end:     '',
}

export function useFilters() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  // Build clean params object — only include non-empty values
  const activeParams = useMemo(() => {
    return Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
    )
  }, [filters])

  // Count how many filters are active (excluding search)
  const activeFilterCount = useMemo(() => {
    const { search: _search, ...rest } = filters
    return Object.values(rest).filter((v) => v !== '').length
  }, [filters])

  const hasActiveFilters = activeFilterCount > 0 || filters.search !== ''

  return {
    filters,
    activeParams,
    activeFilterCount,
    hasActiveFilters,
    setFilter,
    resetFilters,
  }
}