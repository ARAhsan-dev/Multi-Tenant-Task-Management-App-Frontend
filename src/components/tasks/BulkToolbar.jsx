import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'

export default function BulkToolbar({
  selectedTasks  = [],
  onClearSelection,
  onBulkUpdate,
  onBulkDelete,
}) {
  if (selectedTasks.length === 0) return null

  return (
    <div className="
      fixed bottom-8 left-1/2 -translate-x-1/2 z-50
      flex items-center gap-3 px-4 py-3
      glass-elevated rounded-2xl border border-primary/30
      shadow-glow animate-slide-up
    ">
      {/* Count */}
      <div className="flex items-center gap-2 pr-3
                      border-r border-border-default">
        <span className="
          w-6 h-6 rounded-full bg-primary text-white
          text-xs font-bold flex items-center justify-center
        ">
          {selectedTasks.length}
        </span>
        <span className="text-sm font-medium text-text-primary">
          selected
        </span>
      </div>

      {/* Stacked assignee avatars */}
      {selectedTasks.length <= 5 && (
        <div className="flex items-center pr-3
                        border-r border-border-default">
          {selectedTasks.slice(0, 4).map((task, i) => (
            <div
              key={task.id}
              style={{ marginLeft: i === 0 ? 0 : '-6px', zIndex: 4 - i }}
              className="relative"
            >
              <Avatar
                username={task.assignee?.username || '?'}
                size="xs"
                showTooltip
              />
            </div>
          ))}
          {selectedTasks.length > 4 && (
            <span className="text-xs text-text-muted ml-1">
              +{selectedTasks.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onBulkUpdate}
          icon={
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14
                       a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15
                       l-4 1 1-4 9.5-9.5z"/>
            </svg>
          }
        >
          Update
        </Button>

        <Button
          variant="danger"
          size="sm"
          onClick={onBulkDelete}
          icon={
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
            </svg>
          }
        >
          Delete
        </Button>
      </div>

      {/* Clear */}
      <button
        onClick={onClearSelection}
        className="p-1.5 rounded-lg text-text-muted
                   hover:text-text-primary hover:bg-bg-overlay
                   transition-colors ml-1"
        title="Clear selection"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}