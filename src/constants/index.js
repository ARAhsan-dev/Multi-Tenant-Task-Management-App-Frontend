// ─── Status ───────────────────────────────────────────
export const TASK_STATUS = {
  TODO:        'todo',
  IN_PROGRESS: 'in_progress',
  DONE:        'done',
}

export const STATUS_CONFIG = {
  todo: {
    label:      'To Do',
    color:      '#475569',
    bg:         'rgba(71, 85, 105, 0.15)',
    border:     'rgba(71, 85, 105, 0.3)',
    dotColor:   '#475569',
    badgeClass: 'text-slate-400 bg-slate-400/10 border border-slate-400/20',
  },
  in_progress: {
    label:      'In Progress',
    color:      '#6366F1',
    bg:         'rgba(99, 102, 241, 0.15)',
    border:     'rgba(99, 102, 241, 0.3)',
    dotColor:   '#6366F1',
    badgeClass: 'text-indigo-400 bg-indigo-400/10 border border-indigo-400/20',
  },
  done: {
    label:      'Done',
    color:      '#10B981',
    bg:         'rgba(16, 185, 129, 0.15)',
    border:     'rgba(16, 185, 129, 0.3)',
    dotColor:   '#10B981',
    badgeClass: 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20',
  },
}

export const STATUS_COLUMNS = [
  TASK_STATUS.TODO,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.DONE,
]

// Valid transitions — matches backend exactly
export const STATUS_TRANSITIONS = {
  todo:        ['in_progress'],
  in_progress: ['todo', 'done'],
  done:        ['in_progress'],
}

// ─── Priority ─────────────────────────────────────────
export const TASK_PRIORITY = {
  LOW:    'low',
  MEDIUM: 'medium',
  HIGH:   'high',
}

export const PRIORITY_CONFIG = {
  low: {
    label:      'Low',
    color:      '#10B981',
    bg:         'rgba(16, 185, 129, 0.1)',
    border:     'rgba(16, 185, 129, 0.2)',
    dotColor:   '#10B981',
    badgeClass: 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20',
    order:      1,
  },
  medium: {
    label:      'Medium',
    color:      '#F59E0B',
    bg:         'rgba(245, 158, 11, 0.1)',
    border:     'rgba(245, 158, 11, 0.2)',
    dotColor:   '#F59E0B',
    badgeClass: 'text-amber-400 bg-amber-400/10 border border-amber-400/20',
    order:      2,
  },
  high: {
    label:      'High',
    color:      '#EF4444',
    bg:         'rgba(239, 68, 68, 0.1)',
    border:     'rgba(239, 68, 68, 0.2)',
    dotColor:   '#EF4444',
    badgeClass: 'text-red-400 bg-red-400/10 border border-red-400/20',
    order:      3,
  },
}

export const PRIORITY_OPTIONS = [
  { value: 'low',    label: 'Low',    color: '#10B981' },
  { value: 'medium', label: 'Medium', color: '#F59E0B' },
  { value: 'high',   label: 'High',   color: '#EF4444' },
]

// ─── Pagination ───────────────────────────────────────
export const DEFAULT_PAGE_LIMIT = 20
export const INFINITE_SCROLL_THRESHOLD = 200 // px from bottom

// ─── Views ────────────────────────────────────────────
export const VIEW_MODES = {
  KANBAN: 'kanban',
  LIST:   'list',
}

// ─── Query Keys ───────────────────────────────────────
// Centralized so all hooks stay in sync
export const QUERY_KEYS = {
  tasks:       'tasks',
  task:        'task',
  users:       'users',
  user:        'user',
  tenant:      'tenant',
}

// ─── Due Date ─────────────────────────────────────────
export const DUE_DATE_STATUS = {
  OVERDUE:    'overdue',
  DUE_TODAY:  'due_today',
  DUE_SOON:   'due_soon',   // within 3 days
  UPCOMING:   'upcoming',
}

export const DUE_DATE_CONFIG = {
  overdue: {
    label:      'Overdue',
    color:      '#EF4444',
    bgClass:    'text-red-400',
  },
  due_today: {
    label:      'Due Today',
    color:      '#F59E0B',
    bgClass:    'text-amber-400',
  },
  due_soon: {
    label:      'Due Soon',
    color:      '#F59E0B',
    bgClass:    'text-amber-400',
  },
  upcoming: {
    label:      '',
    color:      '#94A3B8',
    bgClass:    'text-slate-400',
  },
}

// ─── Local Storage Keys ───────────────────────────────
export const STORAGE_KEYS = {
  token:    'token',
  user:     'user',
  tenant:   'tenant',
  viewMode: 'viewMode',
}

// ─── API ─────────────────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'