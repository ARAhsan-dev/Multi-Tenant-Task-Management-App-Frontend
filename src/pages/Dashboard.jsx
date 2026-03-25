import { useState, useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { VIEW_MODES, STORAGE_KEYS } from '@/constants'
import { useFilters } from '@/hooks/useFilters'
import { useDebounce } from '@/hooks/useDebounce'
import { useTasks, useInfiniteTasks, useDeleteTask } from '@/hooks/useTasks'
import { useAuth } from '@/hooks/useAuth'
import Topbar from '@/components/layout/Topbar'
import FilterPanel from '@/components/filters/FilterPanel'
import FilterChips from '@/components/filters/FilterChips'
import KanbanBoard from '@/components/kanban/KanbanBoard'
import TaskRow from '@/components/tasks/TaskRow'
import TaskModal from '@/components/tasks/TaskModal'
import BulkCreateModal from '@/components/tasks/BulkCreateModal'
import BulkUpdateModal from '@/components/tasks/BulkUpdateModal'
import BulkToolbar from '@/components/tasks/BulkToolbar'
import Button from '@/components/ui/Button'
import { ListRowSkeleton } from '@/components/ui/Skeleton'
import { usersAPI } from '@/api'
import { useQuery } from '@tanstack/react-query'

export default function Dashboard() {
  const { user } = useAuth()

  // ── View mode ─────────────────────────────────────────
  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem(STORAGE_KEYS.viewMode) || VIEW_MODES.KANBAN
  )

  // ── Filter state ──────────────────────────────────────
  const {
    filters, activeParams, activeFilterCount,
    hasActiveFilters, setFilter, resetFilters,
  } = useFilters()

  const [showFilters, setShowFilters] = useState(false)
  const debouncedSearch = useDebounce(filters.search, 400)

  // ── Modal state ───────────────────────────────────────
  const [modal, setModal] = useState({
    open: false, mode: 'create', task: null,
  })

  const openCreate = () =>
    setModal({ open: true, mode: 'create', task: null })
  const openView = (task) =>
    setModal({ open: true, mode: 'view', task })
  const openEdit = (task) =>
    setModal({ open: true, mode: 'edit', task })
  const closeModal = () =>
    setModal((p) => ({ ...p, open: false }))

  // ── Bulk state ────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [bulkCreateOpen, setBulkCreateOpen] = useState(false)
  const [bulkUpdateOpen, setBulkUpdateOpen] = useState(false)

  // ── Fetch users in tenant ─────────────────────────────
  const { data: users = [] } = useQuery({
    queryKey: ['tenant-users', user?.tenant_id],
    queryFn: async () => {
      try {
        const res = await usersAPI.list()
        return res.data
      } catch { return [] }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  })

  // ── Build query params ────────────────────────────────
  const queryParams = {
    ...activeParams,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  }

  // ── Kanban — fetch all at once ────────────────────────
  const {
    data: kanbanData,
    isLoading: kanbanLoading,
    isError: kanbanError,
    refetch: kanbanRefetch,
  } = useTasks({ ...queryParams, limit: 100 })

  // ── List — infinite scroll ────────────────────────────
  const {
    data: infiniteData,
    isLoading: listLoading,
    isError: listError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: listRefetch,
  } = useInfiniteTasks(queryParams)

  // ── Flatten pages for list view ───────────────────────
  const listTasks = infiniteData?.pages?.flatMap((p) => p.data) || []
  const kanbanTasks = kanbanData?.data || []
  const totalCount = kanbanData?.total || 0

  const isLoading = viewMode === VIEW_MODES.KANBAN ? kanbanLoading : listLoading
  const isError = viewMode === VIEW_MODES.KANBAN ? kanbanError : listError
  const refetch = viewMode === VIEW_MODES.KANBAN ? kanbanRefetch : listRefetch

  // ── Selected tasks objects ────────────────────────────
  const allTasks = kanbanTasks.length ? kanbanTasks : listTasks
  const selectedTasks = allTasks.filter((t) => selectedIds.has(t.id))

  // ── Selection handlers ────────────────────────────────
  const toggleSelect = (taskId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(taskId) ? next.delete(taskId) : next.add(taskId)
      return next
    })
  }
  const clearSelection = () => setSelectedIds(new Set())

  // ── Bulk delete ───────────────────────────────────────
  const { mutate: deleteTask } = useDeleteTask()
  const handleBulkDelete = () => {
    selectedIds.forEach((id) => deleteTask(id))
    clearSelection()
  }

  // ── Infinite scroll trigger ───────────────────────────
  const { ref: bottomRef, inView } = useInView({ threshold: 0 })
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  // ── Keyboard shortcuts ────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape' && modal.open) closeModal()
      if (
        e.key === 'n' && !modal.open &&
        e.target.tagName !== 'INPUT' &&
        e.target.tagName !== 'TEXTAREA'
      ) openCreate()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [modal.open])

  return (
    <div className="flex flex-col h-full overflow-hidden bg-bg-base">

      {/* ── Topbar ── */}
      <Topbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onNewTask={openCreate}
        search={filters.search}
        onSearchChange={(v) => setFilter('search', v)}
      />

      {/* ── Sub-header ── */}
      <div className="flex items-center gap-3 px-6 py-3
                      border-b border-border-subtle bg-bg-surface
                      shrink-0 flex-wrap">

        {/* Filter toggle */}
        <button
          onClick={() => setShowFilters((p) => !p)}
          className={`
            inline-flex items-center gap-2 px-3 py-1.5
            rounded-xl text-sm font-medium border
            transition-all duration-200
            ${showFilters
              ? 'bg-primary/15 text-primary border-primary/25'
              : 'text-text-muted border-border-default hover:text-text-primary hover:bg-bg-elevated'
            }
          `}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth={2}>
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-primary text-white
                             text-2xs font-bold flex items-center
                             justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Bulk Create */}
        <button
          onClick={() => setBulkCreateOpen(true)}
          className="
            inline-flex items-center gap-2 px-3 py-1.5
            rounded-xl text-sm font-medium border
            text-text-muted border-border-default
            hover:text-text-primary hover:bg-bg-elevated
            transition-all duration-200
          "
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Bulk Create
        </button>

        {/* Active filter chips */}
        <FilterChips
          filters={filters}
          users={users}
          onRemove={(key) => setFilter(key, '')}
        />

        {/* Task count */}
        <span className="ml-auto text-xs text-text-muted shrink-0">
          {isLoading ? '...' : `${totalCount} tasks`}
        </span>
      </div>

      {/* ── Filter panel ── */}
      {showFilters && (
        <div className="px-6 py-3 border-b border-border-subtle
                        bg-bg-surface shrink-0">
          <FilterPanel
            filters={filters}
            onFilterChange={setFilter}
            onReset={resetFilters}
            users={users}
            activeCount={activeFilterCount}
          />
        </div>
      )}

      {/* ── Error banner ── */}
      {isError && (
        <div className="mx-6 mt-4 px-4 py-3 rounded-xl
                        bg-danger/10 border border-danger/20
                        flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-danger shrink-0"
              viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm text-danger">Failed to load tasks</p>
          </div>
          <Button variant="danger" size="xs" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex-1 overflow-hidden">

        {/* KANBAN VIEW */}
        {viewMode === VIEW_MODES.KANBAN && (
          <div className="h-full p-6 overflow-x-auto overflow-y-hidden">
            <KanbanBoard
              tasks={kanbanTasks}
              loading={kanbanLoading}
              onOpenTask={openView}
              onEditTask={openEdit}
              searchQuery={debouncedSearch}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
            />
          </div>
        )}

        {/* LIST VIEW */}
        {viewMode === VIEW_MODES.LIST && (
          <div className="h-full overflow-y-auto">

            {/* List header */}
            <div className="
  sticky top-0 z-10
  flex items-center gap-3 px-3 py-2.5
  bg-bg-surface border-b border-border-subtle
  text-xs font-display font-semibold text-text-muted
  uppercase tracking-widest
">
              {/* ── Selectors ── */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-5 shrink-0" /> {/* Checkbox */}
                <div className="w-2.5 shrink-0" /> {/* Priority dot */}
              </div>

              {/* ── Title ── */}
              <div className="flex-1 min-w-0 max-w-[min(65%,18rem)]">
                Title
              </div>

              {/* ── Metadata ── */}
              <div className="flex items-center gap-2 shrink-0 ml-4">
                <div className="hidden sm:block w-[4.5rem]">Status</div>
                <div className="hidden md:block w-[4rem]">Priority</div>
                <div className="hidden lg:block min-w-[3.25rem] text-right">Due</div>
              </div>

              {/* ── Assignee & Actions ── */}
              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <div className="w-6 text-center">User</div>
                <div className="w-6" />
              </div>
            </div>

            {/* Loading skeletons */}
            {listLoading && (
              <div>
                {[...Array(8)].map((_, i) => (
                  <ListRowSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!listLoading && listTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center
                              py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-bg-elevated
                                flex items-center justify-center
                                border border-border-default">
                  <svg className="w-7 h-7 text-text-muted"
                    viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth={1.5}>
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0
                             002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                    <rect x="9" y="3" width="6" height="4" rx="2" />
                    <line x1="9" y1="12" x2="15" y2="12" />
                    <line x1="9" y1="16" x2="12" y2="16" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold
                                text-text-primary mb-1">
                    No tasks found
                  </p>
                  <p className="text-sm text-text-muted">
                    {hasActiveFilters
                      ? 'Try adjusting your filters'
                      : 'Create your first task to get started'
                    }
                  </p>
                </div>
                {hasActiveFilters ? (
                  <Button variant="secondary" size="sm"
                    onClick={resetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button size="sm" onClick={openCreate}>
                    Create Task
                  </Button>
                )}
              </div>
            )}

            {/* Task rows */}
            {listTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onOpen={openView}
                onEdit={openEdit}
                searchQuery={debouncedSearch}
                selected={selectedIds.has(task.id)}
                onToggleSelect={toggleSelect}
              />
            ))}

            {/* Infinite scroll sentinel */}
            <div ref={bottomRef} className="py-4 flex justify-center">
              {isFetchingNextPage && (
                <div className="flex items-center gap-2
                                text-sm text-text-muted">
                  <span className="w-4 h-4 rounded-full border-2
                                   border-primary border-r-transparent
                                   animate-spin" />
                  Loading more...
                </div>
              )}
              {!hasNextPage && listTasks.length > 0 && (
                <p className="text-xs text-text-muted">
                  All tasks loaded
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── FAB — mobile new task ── */}
      <button
        onClick={openCreate}
        className="
          fixed bottom-6 right-6 z-40
          w-14 h-14 rounded-2xl
          bg-primary shadow-glow
          flex items-center justify-center
          text-white transition-all duration-200
          hover:shadow-glow-lg hover:scale-105
          active:scale-95 lg:hidden
        "
        title="New Task (N)"
      >
        <svg className="w-6 h-6" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </button>

      {/* ── Task Modal ── */}
      <TaskModal
        isOpen={modal.open}
        onClose={closeModal}
        task={modal.task}
        mode={modal.mode}
        users={users}
      />

      {/* ── Bulk Toolbar ── */}
      <BulkToolbar
        selectedTasks={selectedTasks}
        onClearSelection={clearSelection}
        onBulkUpdate={() => setBulkUpdateOpen(true)}
        onBulkDelete={handleBulkDelete}
      />

      {/* ── Bulk Create Modal ── */}
      <BulkCreateModal
        isOpen={bulkCreateOpen}
        onClose={() => setBulkCreateOpen(false)}
        users={users}
      />

      {/* ── Bulk Update Modal ── */}
      <BulkUpdateModal
        isOpen={bulkUpdateOpen}
        onClose={() => {
          setBulkUpdateOpen(false)
          clearSelection()
        }}
        selectedTasks={selectedTasks}
        users={users}
      />
    </div>
  )
}