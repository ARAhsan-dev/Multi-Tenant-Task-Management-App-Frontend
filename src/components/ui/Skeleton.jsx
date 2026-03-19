// Single skeleton block
export function SkeletonBlock({ className = '' }) {
  return <div className={`skeleton ${className}`} />
}

// Task card skeleton
export function TaskCardSkeleton() {
  return (
    <div className="task-card space-y-3 pointer-events-none">
      <div className="flex items-start justify-between gap-2">
        <SkeletonBlock className="h-4 w-3/4" />
        <SkeletonBlock className="h-5 w-14 rounded-full" />
      </div>
      <SkeletonBlock className="h-3 w-full" />
      <SkeletonBlock className="h-3 w-2/3" />
      <div className="flex items-center justify-between pt-1">
        <SkeletonBlock className="h-5 w-16 rounded-full" />
        <SkeletonBlock className="h-6 w-6 rounded-full" />
      </div>
    </div>
  )
}

// Kanban column skeleton
export function KanbanColumnSkeleton() {
  return (
    <div className="kanban-column gap-3">
      <div className="flex items-center gap-2 mb-2 px-1">
        <SkeletonBlock className="h-4 w-4 rounded-full" />
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="h-5 w-6 rounded-full ml-auto" />
      </div>
      {[...Array(3)].map((_, i) => (
        <TaskCardSkeleton key={i} />
      ))}
    </div>
  )
}

// Full board skeleton
export function BoardSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <KanbanColumnSkeleton key={i} />
      ))}
    </div>
  )
}

// List row skeleton
export function ListRowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-4 py-3
                    border-b border-border-subtle">
      <SkeletonBlock className="h-4 w-4 rounded" />
      <SkeletonBlock className="h-4 flex-1 max-w-xs" />
      <SkeletonBlock className="h-5 w-20 rounded-full" />
      <SkeletonBlock className="h-5 w-16 rounded-full" />
      <SkeletonBlock className="h-4 w-24 ml-auto" />
      <SkeletonBlock className="h-6 w-6 rounded-full" />
    </div>
  )
}