import React, {
  useState,
  useEffect,
  useReducer,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  CheckSquare,
  Timer,
  FileText,
  LayoutDashboard,
  Sun,
  Moon,
  Search,
  Plus,
  Check,
  X,
  ChevronRight,
  ChevronDown,
  Menu,
  Star,
  Archive,
  Download,
  Upload,
  Settings,
  HelpCircle,
  Sparkles,
  Target,
  TrendingUp,
  Calendar,
  Clock,
  Tag,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Leaf,
  CloudRain,
  Radio,
  Edit3,
  Bold,
  Italic,
  List,
  Code,
  Heading1,
  Heading2,
  Pin,
  Trash2,
  ExternalLink,
  ChevronLeft,
  AlertCircle,
  Filter,
  GripVertical,
  Maximize2,
  Minimize2,
  RefreshCw,
  Zap,
  Award,
  BookOpen,
  Coffee,
  Heart,
  MessageSquare,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// ============== TYPES ==============
type Priority = 'low' | 'medium' | 'high';
type TaskView = 'today' | 'upcoming' | 'all' | 'completed';
type Module = 'tasks' | 'pomodoro' | 'notes' | 'dashboard';
type AccentColor = 'indigo' | 'emerald' | 'rose' | 'amber' | 'sky';
type RecurringType = 'none' | 'daily' | 'weekly';

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  priority: Priority;
  dueDate: string;
  tags: string[];
  subtasks: SubTask[];
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  order: number;
  recurring: RecurringType;
  linkedPomodoro?: boolean;
}

interface PomodoroSession {
  id: string;
  type: 'work' | 'shortBreak' | 'longBreak';
  duration: number;
  completedAt: string;
  taskId?: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDates: string[];
}

interface HabitLog {
  [date: string]: { [habitId: string]: boolean };
}

interface JournalEntry {
  date: string;
  content: string;
}

interface Settings {
  userName: string;
  theme: AccentColor;
  darkMode: boolean;
  pomodoroWork: number;
  pomodoroShortBreak: number;
  pomodoroLongBreak: number;
  pomodoroLongBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  dailyPomodoroGoal: number;
  onboardingComplete: boolean;
}

interface AppState {
  tasks: Task[];
  notes: Note[];
  pomodoroSessions: PomodoroSession[];
  habits: Habit[];
  habitLog: HabitLog;
  journalEntries: JournalEntry[];
  settings: Settings;
}

type AppAction =
  | { type: 'SET_STATE'; payload: Partial<AppState> }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'REORDER_TASKS'; payload: Task[] }
  | { type: 'ADD_NOTE'; payload: Note }
  | { type: 'UPDATE_NOTE'; payload: Note }
  | { type: 'DELETE_NOTE'; payload: string }
  | { type: 'ADD_POMODORO_SESSION'; payload: PomodoroSession }
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'UPDATE_HABIT'; payload: Habit }
  | { type: 'DELETE_HABIT'; payload: string }
  | { type: 'TOGGLE_HABIT'; payload: { habitId: string; date: string } }
  | { type: 'UPDATE_JOURNAL'; payload: JournalEntry }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> };

// ============== CONSTANTS ==============
const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "Small steps consistently taken lead to big results.", author: "Seth Godin" },
  { text: "Your future is created by what you do today.", author: "Robert Kiyosaki" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Productivity is never an accident. It is the result of commitment.", author: "Paul J. Meyer" },
  { text: "You don't have to see the whole staircase, just take the first step.", author: "Martin Luther King Jr." },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "The key is not to prioritize your schedule, but to schedule your priorities.", author: "Stephen Covey" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "A year from now you may wish you had started today.", author: "Karen Lamb" },
  { text: "Do something today your future self will thank you for.", author: "Sean Patrick Flanery" },
  { text: "Time is more valuable than money. You can get more money, but you cannot get more time.", author: "Jim Rohn" },
  { text: "The way to get things done is not to mind who gets the credit.", author: "John Wooden" },
  { text: "Planning is bringing the future into the present.", author: "Alan Lakein" },
  { text: "Efficiency is doing things right; effectiveness is doing the right things.", author: "Peter Drucker" },
  { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Don't wait. The time will never be just right.", author: "Napoleon Hill" },
  { text: "You become what you think about most of the time.", author: "Earl Nightingale" },
  { text: "The harder you work, the harder it is to surrender.", author: "Vince Lombardi" },
  { text: "Work smarter, not harder.", author: "Allan F. Mogensen" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "What you do today can improve all your tomorrows.", author: "Ralph Marston" },
  { text: "Begin with the end in mind.", author: "Stephen Covey" },
  { text: "Productivity is being able to accomplish things with least amount of time possible.", author: "James Clear" },
  { text: "If you spend too much time thinking about a thing, you'll never get it done.", author: "Bruce Lee" },
];

const HABIT_ICONS = ['star', 'heart', 'target', 'zap', 'coffee', 'book', 'leaf', 'sun'];

const SOUNDS = {
  rain: { name: 'Rain', icon: CloudRain },
  lofi: { name: 'Lo-Fi Beats', icon: Radio },
  whiteNoise: { name: 'White Noise', icon: Volume2 },
};

const DEFAULT_SETTINGS: Settings = {
  userName: '',
  theme: 'indigo',
  darkMode: false,
  pomodoroWork: 25,
  pomodoroShortBreak: 5,
  pomodoroLongBreak: 15,
  pomodoroLongBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  dailyPomodoroGoal: 8,
  onboardingComplete: false,
};

// ============== UTILITIES ==============
const generateId = () => Math.random().toString(36).substr(2, 9);

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const formatDateTime = (date: Date) => {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isToday = (dateString: string) => {
  return dateString === formatDate(new Date());
};

const getAccentColors = (theme: AccentColor) => {
  const colors: Record<AccentColor, { [key: number]: string }> = {
    indigo: { 50: '#eef2ff', 100: '#e0e7ff', 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' },
    emerald: { 50: '#ecfdf5', 100: '#d1fae5', 400: '#34d399', 500: '#10b981', 600: '#059669', 700: '#047857' },
    rose: { 50: '#fff1f2', 100: '#ffe4e6', 400: '#fb7185', 500: '#f43f5e', 600: '#e11d48', 700: '#be123c' },
    amber: { 50: '#fffbeb', 100: '#fef3c7', 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309' },
    sky: { 50: '#f0f9ff', 100: '#e0f2fe', 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1' },
  };
  return colors[theme];
};

const getPriorityColor = (priority: Priority) => {
  switch (priority) {
    case 'high': return 'text-red-500 bg-red-50 dark:bg-red-900/20';
    case 'medium': return 'text-amber-500 bg-amber-50 dark:bg-amber-900/20';
    case 'low': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
  }
};

// ============== REDUCER ==============
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload),
      };
    case 'TOGGLE_TASK': {
      const task = state.tasks.find(t => t.id === action.payload);
      if (!task) return state;
      const updatedTask = {
        ...task,
        completed: !task.completed,
        completedAt: !task.completed ? new Date().toISOString() : undefined,
      };
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.payload ? updatedTask : t),
      };
    }
    case 'REORDER_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_NOTE':
      return { ...state, notes: [action.payload, ...state.notes] };
    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map(n => n.id === action.payload.id ? action.payload : n),
      };
    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter(n => n.id !== action.payload),
      };
    case 'ADD_POMODORO_SESSION':
      return { ...state, pomodoroSessions: [...state.pomodoroSessions, action.payload] };
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.payload] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map(h => h.id === action.payload.id ? action.payload : h),
      };
    case 'DELETE_HABIT':
      return {
        ...state,
        habits: state.habits.filter(h => h.id !== action.payload),
      };
    case 'TOGGLE_HABIT': {
      const { habitId, date } = action.payload;
      const currentCompleted = state.habitLog[date]?.[habitId] ?? false;
      return {
        ...state,
        habitLog: {
          ...state.habitLog,
          [date]: {
            ...state.habitLog[date],
            [habitId]: !currentCompleted,
          },
        },
      };
    }
    case 'UPDATE_JOURNAL': {
      const existingIdx = state.journalEntries.findIndex(j => j.date === action.payload.date);
      if (existingIdx >= 0) {
        const updated = [...state.journalEntries];
        updated[existingIdx] = action.payload;
        return { ...state, journalEntries: updated };
      }
      return { ...state, journalEntries: [...state.journalEntries, action.payload] };
    }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
};

// ============== STORAGE HOOK ==============
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const debouncedSetRef = useRef(
    debounce((value: T) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
          console.warn('localStorage quota exceeded');
        }
      }
    }, 300)
  );

  useEffect(() => {
    debouncedSetRef.current(storedValue);
  }, [storedValue]);

  return [storedValue, setStoredValue];
};

function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// ============== MAIN APP ==============
export default function App() {
  const initialState: AppState = {
    tasks: [],
    notes: [],
    pomodoroSessions: [],
    habits: [],
    habitLog: {},
    journalEntries: [],
    settings: DEFAULT_SETTINGS,
  };

  const [savedState, setSavedState] = useLocalStorage<AppState>('flowspace_state', initialState);
  const [state, dispatch] = useReducer(appReducer, savedState);

  useEffect(() => {
    dispatch({ type: 'SET_STATE', payload: savedState });
  }, []);

  useEffect(() => {
    setSavedState(state);
  }, [state, setSavedState]);

  const [activeModule, setActiveModule] = useState<Module>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(!state.settings.onboardingComplete);
  const [focusMode, setFocusMode] = useState<{ active: boolean; taskId: string | null }>({ active: false, taskId: null });

  const accent = state.settings.theme;
  const accentColors = getAccentColors(accent);
  const darkMode = state.settings.darkMode;

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.className = '';
    document.documentElement.classList.add(`theme-${accent}`);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
  }, [accent, darkMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setQuickNoteOpen(false);
        setHelpOpen(false);
        setFocusMode({ active: false, taskId: null });
      }
      if (e.key === '?' && !e.shiftKey) {
        setHelpOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModule, onboardingOpen]);

  const exportData = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowspace-backup-${formatDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        dispatch({ type: 'SET_STATE', payload: data });
      } catch {
        alert('Invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  const modules = [
    { id: 'dashboard' as Module, icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'tasks' as Module, icon: CheckSquare, label: 'Tasks' },
    { id: 'pomodoro' as Module, icon: Timer, label: 'Pomodoro' },
    { id: 'notes' as Module, icon: FileText, label: 'Notes' },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} transition-colors duration-300`}>
      {/* Onboarding */}
      {onboardingOpen && !state.settings.onboardingComplete && (
        <OnboardingModal
          accent={accent}
          accentColors={accentColors}
          darkMode={darkMode}
          onComplete={(name, theme) => {
            dispatch({ type: 'UPDATE_SETTINGS', payload: { userName: name, theme, onboardingComplete: true } });
            setOnboardingOpen(false);
          }}
        />
      )}

      {/* Search Modal */}
      {searchOpen && (
        <SearchModal
          tasks={state.tasks}
          notes={state.notes}
          query={searchQuery}
          setQuery={setSearchQuery}
          onClose={() => {
            setSearchOpen(false);
            setSearchQuery('');
          }}
          onSelectTask={() => {
            setActiveModule('tasks');
            setSearchOpen(false);
            setSearchQuery('');
          }}
          onSelectNote={() => {
            setActiveModule('notes');
            setSearchOpen(false);
            setSearchQuery('');
          }}
          onSelectModule={(mod) => {
            setActiveModule(mod);
            setSearchOpen(false);
            setSearchQuery('');
          }}
          accentColors={accentColors}
          darkMode={darkMode}
        />
      )}

      {/* Quick Note Modal */}
      {quickNoteOpen && (
        <QuickNoteModal
          onSave={(note) => {
            dispatch({ type: 'ADD_NOTE', payload: note });
            setQuickNoteOpen(false);
          }}
          onClose={() => setQuickNoteOpen(false)}
          accentColors={accentColors}
          darkMode={darkMode}
        />
      )}

      {/* Help Modal */}
      {helpOpen && (
        <HelpModal onClose={() => setHelpOpen(false)} darkMode={darkMode} />
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 ${
            darkMode ? 'bg-slate-900' : 'bg-slate-900'
          } w-64 flex flex-col transition-all duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-16'
          }`}
        >
          {/* Logo */}
          <div className="p-4 flex items-center gap-3 h-16 border-b border-slate-700/50">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: accentColors[500] }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className={`font-semibold text-white transition-opacity duration-200 ${sidebarOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0'}`}>
              Flowspace
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {modules.map((mod) => {
              const isActive = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => {
                    setActiveModule(mod.id);
                    setFocusMode({ active: false, taskId: null });
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                  style={isActive ? { backgroundColor: accentColors[600] } : {}}
                >
                  <mod.icon className="w-5 h-5 flex-shrink-0" />
                  <span className={`transition-opacity duration-200 ${sidebarOpen ? 'opacity-100' : 'opacity-0 lg:hidden'}`}>
                    {mod.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-slate-700/50 space-y-2">
            <button
              onClick={() => setQuickNoteOpen(true)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${!sidebarOpen && 'lg:justify-center'}`}
            >
              <Plus className="w-5 h-5 flex-shrink-0" />
              <span className={`transition-opacity duration-200 ${sidebarOpen ? 'opacity-100' : 'opacity-0 lg:hidden'}`}>
                Quick Note
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: 'UPDATE_SETTINGS', payload: { darkMode: !darkMode } })}
                className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${!sidebarOpen && 'lg:w-full lg:justify-center'}`}
              >
                {darkMode ? <Sun className="w-5 h-5 flex-shrink-0" /> : <Moon className="w-5 h-5 flex-shrink-0" />}
              </button>
              <button
                onClick={exportData}
                className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${!sidebarOpen && 'lg:hidden'}`}
              >
                <Download className="w-5 h-5 flex-shrink-0" />
              </button>
              <label className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer ${!sidebarOpen && 'lg:hidden'}`}>
                <Upload className="w-5 h-5 flex-shrink-0" />
                <input type="file" accept=".json" onChange={importData} className="hidden" />
              </label>
              <button
                onClick={() => setHelpOpen(true)}
                className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${!sidebarOpen && 'lg:hidden'}`}
              >
                <HelpCircle className="w-5 h-5 flex-shrink-0" />
              </button>
            </div>
          </div>

          {/* Collapse Toggle - Desktop */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-slate-700 rounded-full items-center justify-center text-white hover:bg-slate-600 transition-colors"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 flex flex-col min-w-0 ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} transition-colors duration-300`}>
          {/* Top Bar */}
          <header className={`sticky top-0 z-30 ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white/80 border-slate-200'} border-b backdrop-blur-sm`}>
            <div className="flex items-center justify-between px-4 lg:px-6 h-16">
              {/* Left */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                </button>
                <div className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  <div className="text-sm font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </div>
                  <div className="text-xs">
                    {formatTime(currentTime)}
                  </div>
                </div>
              </div>

              {/* Right */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSearchOpen(true)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:block text-sm">Search...</span>
                  <kbd className={`hidden sm:inline-flex items-center px-1.5 h-5 text-xs rounded ${
                    darkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
                  }`}>
                    Cmd+K
                  </kbd>
                </button>

                <div className="hidden sm:flex items-center gap-1">
                  {(['indigo', 'emerald', 'rose', 'amber', 'sky'] as AccentColor[]).map((color) => (
                    <button
                      key={color}
                      onClick={() => dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: color } })}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        accent === color ? 'scale-125 ring-2 ring-offset-1 dark:ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: getAccentColors(color)[500] }}
                    />
                  ))}
                </div>

                <button
                  onClick={() => dispatch({ type: 'UPDATE_SETTINGS', payload: { darkMode: !darkMode } })}
                  className={`p-2 rounded-lg transition-colors ${
                    darkMode
                      ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-auto p-4 lg:p-6">
            <div className="max-w-6xl mx-auto animate-fade-in">
              {activeModule === 'dashboard' && (
                <Dashboard
                  state={state}
                  dispatch={dispatch}
                  accentColors={accentColors}
                  darkMode={darkMode}
                  onNavigate={setActiveModule}
                  setFocusMode={setFocusMode}
                />
              )}
              {activeModule === 'tasks' && (
                <Tasks
                  state={state}
                  dispatch={dispatch}
                  accentColors={accentColors}
                  darkMode={darkMode}
                  focusMode={focusMode}
                  setFocusMode={setFocusMode}
                />
              )}
              {activeModule === 'pomodoro' && (
                <Pomodoro
                  state={state}
                  dispatch={dispatch}
                  accentColors={accentColors}
                  darkMode={darkMode}
                  settings={state.settings}
                />
              )}
              {activeModule === 'notes' && (
                <Notes
                  state={state}
                  dispatch={dispatch}
                  accentColors={accentColors}
                  darkMode={darkMode}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-900 border-t border-slate-700/50">
        <div className="flex justify-around py-2">
          {modules.map((mod) => {
            const isActive = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className={`flex flex-col items-center px-4 py-2 ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              >
                <mod.icon className="w-6 h-6" style={isActive ? { color: accentColors[400] } : {}} />
                <span className="text-xs mt-1">{mod.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// ============== ONBOARDING ==============
function OnboardingModal({
  accent,
  accentColors,
  darkMode,
  onComplete,
}: {
  accent: AccentColor;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  onComplete: (name: string, theme: AccentColor) => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [theme, setTheme] = useState<AccentColor>(accent);

  const themes: AccentColor[] = ['indigo', 'emerald', 'rose', 'amber', 'sky'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-md ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden animate-scale-in`}>
        {/* Steps indicator */}
        <div className="flex gap-2 p-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`flex-1 h-1 rounded-full transition-colors ${
                i <= step ? '' : darkMode ? 'bg-slate-700' : 'bg-slate-200'
              }`}
              style={{ backgroundColor: i <= step ? accentColors[500] : undefined }}
            />
          ))}
        </div>

        <div className="p-8">
          {step === 0 && (
            <div className="text-center">
              <div
                className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
                style={{ backgroundColor: accentColors[100] }}
              >
                <Sparkles className="w-8 h-8" style={{ color: accentColors[600] }} />
              </div>
              <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Welcome to Flowspace
              </h2>
              <p className={`${darkMode ? 'text-slate-400' : 'text-slate-600'} mb-6`}>
                Your personal productivity workspace
              </p>
              <input
                type="text"
                placeholder="What should we call you?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
                } focus:outline-none focus:ring-2`}
                style={{ '--tw-ring-color': accentColors[500] } as React.CSSProperties}
                autoFocus
              />
            </div>
          )}

          {step === 1 && (
            <div className="text-center">
              <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Pick your accent color
              </h2>
              <p className={`${darkMode ? 'text-slate-400' : 'text-slate-600'} mb-6`}>
                Choose a color that matches your style
              </p>
              <div className="flex justify-center gap-4">
                {themes.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`w-12 h-12 rounded-full transition-transform ${
                      theme === t ? 'scale-110 ring-4 ring-offset-2' : ''
                    } ${darkMode ? 'ring-offset-slate-800' : 'ring-offset-white'}`}
                    style={{ backgroundColor: getAccentColors(t)[500], '--tw-ring-color': getAccentColors(t)[300] } as React.CSSProperties}
                  />
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="text-center">
              <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Ready to go!
              </h2>
              <p className={`${darkMode ? 'text-slate-400' : 'text-slate-600'} mb-6`}>
                You're all set up. Let's start being productive!
              </p>
              <div
                className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center"
                style={{ backgroundColor: accentColors[100] }}
              >
                <CheckSquare className="w-10 h-10" style={{ color: accentColors[600] }} />
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className={`flex-1 py-3 rounded-lg border ${
                  darkMode
                    ? 'border-slate-600 text-slate-300 hover:bg-slate-700'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                } transition-colors`}
              >
                Back
              </button>
            )}
            <button
              onClick={() => {
                if (step < 2) {
                  setStep(step + 1);
                } else {
                  onComplete(name || 'Friend', theme);
                }
              }}
              disabled={step === 0 && !name.trim()}
              className="flex-1 py-3 rounded-lg text-white font-medium transition-colors disabled:opacity-50"
              style={{ backgroundColor: accentColors[500] }}
            >
              {step === 2 ? 'Get Started' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== SEARCH MODAL ==============
function SearchModal({
  tasks,
  notes,
  query,
  setQuery,
  onClose,
  onSelectTask,
  onSelectNote,
  onSelectModule,
  accentColors,
  darkMode,
}: {
  tasks: Task[];
  notes: Note[];
  query: string;
  setQuery: (q: string) => void;
  onClose: () => void;
  onSelectTask: (task: Task) => void;
  onSelectNote: (note: Note) => void;
  onSelectModule: (mod: Module) => void;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const items: { type: 'task' | 'note' | 'module'; item: Task | Note | Module; score: number }[] = [];

    if (!q) return [];

    tasks.forEach((task) => {
      if (task.title.toLowerCase().includes(q) || task.tags.some((t) => t.toLowerCase().includes(q))) {
        items.push({ type: 'task', item: task, score: 10 });
      }
    });

    notes.forEach((note) => {
      if (
        !note.archived &&
        (note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q) ||
          note.tags.some((t) => t.toLowerCase().includes(q)))
      ) {
        items.push({ type: 'note', item: note, score: 8 });
      }
    });

    (['dashboard', 'tasks', 'pomodoro', 'notes'] as Module[]).forEach((mod) => {
      if (mod.includes(q)) {
        items.push({ type: 'module', item: mod, score: 5 });
      }
    });

    return items.sort((a, b) => b.score - a.score);
  }, [query, tasks, notes]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      const result = results[selectedIndex];
      if (result.type === 'task') onSelectTask(result.item as Task);
      else if (result.type === 'note') onSelectNote(result.item as Note);
      else onSelectModule(result.item as Module);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-xl ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-2xl overflow-hidden animate-scale-in`}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search tasks, notes, or jump to module..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`flex-1 bg-transparent outline-none ${
              darkMode ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
            }`}
          />
          <kbd className={`px-2 py-1 text-xs rounded ${darkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
            ESC
          </kbd>
        </div>

        {results.length > 0 ? (
          <div className="max-h-80 overflow-y-auto">
            {results.map((result, i) => (
              <button
                key={`${result.type}-${result.type === 'module' ? result.item : (result.item as Task | Note).id}`}
                onClick={() => {
                  if (result.type === 'task') onSelectTask(result.item as Task);
                  else if (result.type === 'note') onSelectNote(result.item as Note);
                  else onSelectModule(result.item as Module);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                  i === selectedIndex
                    ? darkMode
                      ? 'bg-slate-700'
                      : 'bg-slate-100'
                    : darkMode
                    ? 'hover:bg-slate-700/50'
                    : 'hover:bg-slate-50'
                }`}
              >
                {result.type === 'task' && <CheckSquare className="w-4 h-4 text-slate-400" />}
                {result.type === 'note' && <FileText className="w-4 h-4 text-slate-400" />}
                {result.type === 'module' && <LayoutDashboard className="w-4 h-4 text-slate-400" />}
                <div className="flex-1 min-w-0">
                  <div className={`truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {result.type === 'task' ? (result.item as Task).title : result.type === 'note' ? (result.item as Note).title : result.item}
                  </div>
                  <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : query ? (
          <div className="p-8 text-center text-slate-500">
            No results found
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500">
            Type to search across all modules
          </div>
        )}
      </div>
    </div>
  );
}

// ============== QUICK NOTE MODAL ==============
function QuickNoteModal({
  onSave,
  onClose,
  accentColors,
  darkMode,
}: {
  onSave: (note: Note) => void;
  onClose: () => void;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
}) {
  const [content, setContent] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-lg ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-2xl overflow-hidden animate-scale-in`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4" style={{ color: accentColors[500] }} />
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>Quick Note</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className={`w-full h-40 p-4 resize-none outline-none ${
            darkMode ? 'bg-slate-800 text-white placeholder-slate-500' : 'bg-white text-slate-900 placeholder-slate-400'
          }`}
          autoFocus
        />
        <div className={`flex justify-end gap-2 px-4 py-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}`}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (content.trim()) {
                onSave({
                  id: generateId(),
                  title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
                  content,
                  tags: [],
                  pinned: false,
                  archived: false,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
              }
            }}
            className="px-4 py-2 rounded-lg text-white font-medium"
            style={{ backgroundColor: accentColors[500] }}
          >
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}

// ============== HELP MODAL ==============
function HelpModal({ onClose, darkMode }: { onClose: () => void; darkMode: boolean }) {
  const shortcuts = [
    { key: 'Cmd+K', action: 'Open search' },
    { key: 'N', action: 'New task (in tasks view)' },
    { key: '?', action: 'Toggle this help panel' },
    { key: 'ESC', action: 'Close modals / Focus mode' },
    { key: 'Space', action: 'Start/pause timer (in pomodoro)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-md ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-2xl overflow-hidden animate-scale-in`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-slate-500" />
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>Keyboard Shortcuts</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          {shortcuts.map((s, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{s.action}</span>
              <kbd className={`px-2 py-1 text-sm rounded ${darkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============== DASHBOARD MODULE ==============
function Dashboard({
  state,
  dispatch,
  accentColors,
  darkMode,
  onNavigate,
  setFocusMode,
}: {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  onNavigate: (mod: Module) => void;
  setFocusMode: (mode: { active: boolean; taskId: string | null }) => void;
}) {
  const today = formatDate(new Date());
  const todayTasks = state.tasks.filter((t) => t.dueDate === today && !t.completed);
  const completedToday = state.tasks.filter(
    (t) => t.completedAt && isToday(t.completedAt)
  );
  const priorityCount = {
    high: todayTasks.filter((t) => t.priority === 'high').length,
    medium: todayTasks.filter((t) => t.priority === 'medium').length,
    low: todayTasks.filter((t) => t.priority === 'low').length,
  };

  const todayPomodoros = state.pomodoroSessions.filter((s) =>
    isToday(s.completedAt) && s.type === 'work'
  );

  const weekPomodoros = state.pomodoroSessions.filter((s) => {
    const sessionDate = new Date(s.completedAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return sessionDate >= weekAgo && s.type === 'work';
  });

  const weeklyData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const count = state.pomodoroSessions.filter(
        (s) => formatDate(new Date(s.completedAt)) === dateStr && s.type === 'work'
      ).length;
      data.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        pomodoros: count,
      });
    }
    return data;
  }, [state.pomodoroSessions]);

  const currentJournal = state.journalEntries.find((j) => j.date === today);
  const [journalContent, setJournalContent] = useState(currentJournal?.content || '');

  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  const completedTasks = state.tasks.filter(t => t.completed).length;
  const totalPomodoros = state.pomodoroSessions.filter(s => s.type === 'work').length;
  const weekScore = Math.min(100, Math.round(
    ((completedTasks * 5) + (totalPomodoros * 10)) / 50 * 100
  ));

  const habitStreak = useMemo(() => {
    let streak = 0;
    const todayDate = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(todayDate);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const completed = state.habits.filter(h => state.habitLog[dateStr]?.[h.id]);
      if (completed.length === state.habits.length && state.habits.length > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [state.habits, state.habitLog]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            {greeting()}, {state.settings.userName || 'Friend'}
          </h1>
          <p className={`${darkMode ? 'text-slate-400' : 'text-slate-600'} mt-1`}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className={`flex items-center gap-3 px-4 py-2 rounded-lg ${
          darkMode ? 'bg-slate-800' : 'bg-white'
        }`}>
          <Award className="w-5 h-5" style={{ color: accentColors[500] }} />
          <div>
            <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {weekScore}
            </div>
            <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Weekly Score
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks Summary */}
          <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Today's Tasks
              </h2>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-sm flex items-center gap-1"
                style={{ color: accentColors[500] }}
              >
                View all <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className={`text-center p-3 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                <div className="text-2xl font-bold text-red-500">{priorityCount.high}</div>
                <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>High</div>
              </div>
              <div className={`text-center p-3 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                <div className="text-2xl font-bold text-amber-500">{priorityCount.medium}</div>
                <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Medium</div>
              </div>
              <div className={`text-center p-3 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>
                <div className="text-2xl font-bold text-blue-500">{priorityCount.low}</div>
                <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Low</div>
              </div>
            </div>

            {todayTasks.length === 0 && completedToday.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 mx-auto mb-3" style={{ color: accentColors[500] }} />
                <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>All caught up!</p>
              </div>
            ) : todayTasks.length === 0 ? (
              <div className="text-center py-8">
                <Check className="w-12 h-12 mx-auto mb-3 text-green-500" />
                <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {completedToday.length} tasks completed today!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.slice(0, 5).map((task) => (
                  <button
                    key={task.id}
                    onClick={() => {
                      onNavigate('tasks');
                      setFocusMode({ active: true, taskId: task.id });
                    }}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                      darkMode ? 'bg-slate-700/50 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${
                      task.priority === 'high' ? 'bg-red-500' :
                      task.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                    }`} />
                    <span className={`flex-1 truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {task.title}
                    </span>
                    {task.subtasks.length > 0 && (
                      <span className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pomodoro Stats */}
          <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                <Timer className="w-5 h-5" style={{ color: accentColors[500] }} />
                Pomodoro Progress
              </h2>
              <div className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {todayPomodoros.length}/{state.settings.dailyPomodoroGoal} today
              </div>
            </div>

            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12 }}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    labelStyle={{ color: darkMode ? '#e2e8f0' : '#1e293b' }}
                  />
                  <Bar dataKey="pomodoros" radius={[4, 4, 0, 0]}>
                    {weeklyData.map((_, i) => (
                      <Cell key={i} fill={accentColors[i === weeklyData.length - 1 ? 500 : 400]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className={`flex items-center justify-between mt-4 pt-4 border-t ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <div>
                <div className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>This week</div>
                <div className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {weekPomodoros.length} sessions
                </div>
              </div>
              <button
                onClick={() => onNavigate('pomodoro')}
                className="px-3 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: accentColors[500] }}
              >
                Start Focus
              </button>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Habit Tracker */}
          <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                <Target className="w-5 h-5" style={{ color: accentColors[500] }} />
                Habits
              </h2>
              {habitStreak > 0 && (
                <div className="flex items-center gap-1 text-sm text-amber-500">
                  <Zap className="w-4 h-4" />
                  {habitStreak} day streak
                </div>
              )}
            </div>

            {state.habits.length === 0 ? (
              <HabitEmptyState onAdd={() => {}} accentColors={accentColors} darkMode={darkMode} dispatch={dispatch} />
            ) : (
              <div className="space-y-3">
                {state.habits.map((habit) => {
                  const isComplete = state.habitLog[today]?.[habit.id] ?? false;
                  const Icon = habit.icon === 'star' ? Star :
                              habit.icon === 'heart' ? Heart :
                              habit.icon === 'target' ? Target :
                              habit.icon === 'zap' ? Zap :
                              habit.icon === 'coffee' ? Coffee :
                              habit.icon === 'book' ? BookOpen :
                              habit.icon === 'leaf' ? Leaf : Sparkles;
                  return (
                    <button
                      key={habit.id}
                      onClick={() => dispatch({ type: 'TOGGLE_HABIT', payload: { habitId: habit.id, date: today } })}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                        isComplete
                          ? 'bg-green-500/10 border-green-500/30'
                          : darkMode ? 'bg-slate-700/50 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'
                      } border ${
                        isComplete ? 'border-green-500/30' : darkMode ? 'border-slate-600' : 'border-slate-200'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                          isComplete ? 'bg-green-500 text-white' : ''
                        }`}
                        style={{ backgroundColor: isComplete ? undefined : habit.color + '30' }}
                      >
                        {isComplete ? (
                          <Check className="w-5 h-5 text-white" />
                        ) : (
                          <Icon className="w-5 h-5" style={{ color: habit.color }} />
                        )}
                      </div>
                      <span className={`flex-1 text-left ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {habit.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Journal Entry */}
          <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            <h2 className={`text-lg font-semibold flex items-center gap-2 mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <BookOpen className="w-5 h-5" style={{ color: accentColors[500] }} />
              Daily Journal
            </h2>
            <textarea
              value={journalContent}
              onChange={(e) => {
                setJournalContent(e.target.value);
                dispatch({
                  type: 'UPDATE_JOURNAL',
                  payload: { date: today, content: e.target.value },
                });
              }}
              placeholder="How was your day?"
              className={`w-full h-32 p-3 rounded-lg resize-none outline-none border ${
                darkMode
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          {/* Quote */}
          <div
            className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}
            style={{ borderLeftColor: accentColors[500], borderLeftWidth: '3px' }}
          >
            <p className={`text-lg italic mb-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              "{quote.text}"
            </p>
            <p className={`text-sm ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              — {quote.author}
            </p>
          </div>
        </div>
      </div>

      {/* Habit 30-day Grid */}
      {state.habits.length > 0 && (
        <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            30-Day Habit Grid
          </h2>
          <div className="overflow-x-auto">
            <div className="grid gap-1" style={{ gridTemplateColumns: `auto repeat(30, 1fr)` }}>
              <div />
              {Array.from({ length: 30 }).map((_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (29 - i));
                return (
                  <div
                    key={i}
                    className={`w-6 text-center text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}
                    title={formatDate(date)}
                  >
                    {date.getDate()}
                  </div>
                );
              })}
              {state.habits.map((habit) => {
                const Icon = habit.icon === 'star' ? Star :
                            habit.icon === 'heart' ? Heart :
                            habit.icon === 'target' ? Target :
                            habit.icon === 'zap' ? Zap :
                            habit.icon === 'coffee' ? Coffee :
                            habit.icon === 'book' ? BookOpen :
                            habit.icon === 'leaf' ? Leaf : Sparkles;
                return [
                  <div key={habit.id} className="flex items-center gap-2 pr-2">
                    <Icon className="w-4 h-4" style={{ color: habit.color }} />
                    <span className={`text-sm truncate ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {habit.name}
                    </span>
                  </div>,
                  ...Array.from({ length: 30 }).map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - (29 - i));
                    const dateStr = formatDate(date);
                    const isComplete = state.habitLog[dateStr]?.[habit.id] ?? false;
                    return (
                      <div
                        key={`${habit.id}-${i}`}
                        className={`streak-dot w-6 h-6 rounded cursor-pointer transition-colors ${
                          isComplete ? '' : darkMode ? 'bg-slate-700' : 'bg-slate-100'
                        }`}
                        style={{ backgroundColor: isComplete ? habit.color : undefined }}
                        onClick={() => dispatch({ type: 'TOGGLE_HABIT', payload: { habitId: habit.id, date: dateStr } })}
                        title={`${formatDate(date)} - ${isComplete ? 'Complete' : 'Not complete'}`}
                      />
                    );
                  }),
                ];
              }).flat()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckCircle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function HabitEmptyState({
  accentColors,
  darkMode,
  dispatch,
}: {
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  dispatch: React.Dispatch<AppAction>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [habitName, setHabitName] = useState('');
  const [habitIcon, setHabitIcon] = useState('star');
  const [habitColor, setHabitColor] = useState('#f59e0b');

  const createHabit = () => {
    if (!habitName.trim()) return;
    dispatch({
      type: 'ADD_HABIT',
      payload: {
        id: generateId(),
        name: habitName,
        icon: habitIcon,
        color: habitColor,
        completedDates: [],
      },
    });
    setHabitName('');
    setShowForm(false);
  };

  return (
    <div className="text-center py-6">
      {showForm ? (
        <div className="space-y-4">
          <input
            type="text"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            placeholder="Habit name"
            className={`w-full px-3 py-2 rounded-lg border text-sm ${
              darkMode
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
            autoFocus
          />
          <div className="flex justify-center gap-2">
            {HABIT_ICONS.map((icon) => {
              const Icon = icon === 'star' ? Star :
                          icon === 'heart' ? Heart :
                          icon === 'target' ? Target :
                          icon === 'zap' ? Zap :
                          icon === 'coffee' ? Coffee :
                          icon === 'book' ? BookOpen :
                          icon === 'leaf' ? Leaf : Sparkles;
              return (
                <button
                  key={icon}
                  onClick={() => setHabitIcon(icon)}
                  className={`p-2 rounded-lg transition-colors ${
                    habitIcon === icon
                      ? 'bg-slate-600'
                      : darkMode ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" style={{ color: habitColor }} />
                </button>
              );
            })}
          </div>
          <div className="flex justify-center gap-2">
            {['#f59e0b', '#ef4444', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'].map((color) => (
              <button
                key={color}
                onClick={() => setHabitColor(color)}
                className={`w-6 h-6 rounded-full transition-transform ${
                  habitColor === color ? 'scale-125' : ''
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setShowForm(false)}
              className={`px-3 py-2 rounded-lg text-sm ${
                darkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={createHabit}
              disabled={!habitName.trim()}
              className="px-3 py-2 rounded-lg text-sm text-white disabled:opacity-50"
              style={{ backgroundColor: accentColors[500] }}
            >
              Create
            </button>
          </div>
        </div>
      ) : (
        <>
          <Target className="w-12 h-12 mx-auto mb-3 text-slate-400" />
          <p className={`${darkMode ? 'text-slate-500' : 'text-slate-400'} mb-4`}>
            No habits yet
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium"
            style={{ backgroundColor: accentColors[500] }}
          >
            Create your first habit
          </button>
        </>
      )}
    </div>
  );
}

// ============== TASKS MODULE ==============
function Tasks({
  state,
  dispatch,
  accentColors,
  darkMode,
  focusMode,
  setFocusMode,
}: {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  focusMode: { active: boolean; taskId: string | null };
  setFocusMode: (mode: { active: boolean; taskId: string | null }) => void;
}) {
  const [view, setView] = useState<TaskView>('today');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<Priority | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    state.tasks.forEach((t) => t.tags.forEach((tag) => tags.add(tag)));
    return Array.from(tags);
  }, [state.tasks]);

  const filteredTasks = useMemo(() => {
    const today = formatDate(new Date());
    let tasks = state.tasks;

    if (view === 'today') {
      tasks = tasks.filter((t) => t.dueDate === today && !t.completed);
    } else if (view === 'upcoming') {
      tasks = tasks.filter((t) => {
        const due = new Date(t.dueDate);
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        return due > todayDate && !t.completed;
      });
    } else if (view === 'completed') {
      tasks = tasks.filter((t) => t.completed);
    } else {
      tasks = tasks.filter((t) => !t.completed);
    }

    if (filterTag) {
      tasks = tasks.filter((t) => t.tags.includes(filterTag));
    }
    if (filterPriority) {
      tasks = tasks.filter((t) => t.priority === filterPriority);
    }

    return tasks.sort((a, b) => a.order - b.order);
  }, [state.tasks, view, filterTag, filterPriority]);

  const todayCompleted = state.tasks.filter(
    (t) => t.completedAt && isToday(t.completedAt)
  ).length;
  const todayTotal = state.tasks.filter(
    (t) => t.dueDate === formatDate(new Date())
  ).length;
  const progress = todayTotal > 0 ? (todayCompleted / todayTotal) * 100 : 0;

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (!draggedTask) return;

    const currentIndex = filteredTasks.findIndex((t) => t.id === draggedTask.id);
    if (currentIndex === dropIndex) return;

    const newTasks = [...filteredTasks];
    newTasks.splice(currentIndex, 1);
    newTasks.splice(dropIndex, 0, draggedTask);

    const reorderedTasks = newTasks.map((task, i) => ({
      ...task,
      order: i,
    }));

    const allTasksReordered = state.tasks.map((task) => {
      const reordered = reorderedTasks.find((t) => t.id === task.id);
      return reordered || task;
    });

    dispatch({ type: 'REORDER_TASKS', payload: allTasksReordered });
    setDraggedTask(null);
    setDragOverIndex(null);
  };

  const focusTask = focusMode.taskId
    ? state.tasks.find((t) => t.id === focusMode.taskId)
    : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !newTaskOpen && !editingTask) {
        setNewTaskOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [newTaskOpen, editingTask]);

  if (focusMode.active && focusTask) {
    return (
      <FocusModeView
        task={focusTask}
        dispatch={dispatch}
        accentColors={accentColors}
        darkMode={darkMode}
        onClose={() => setFocusMode({ active: false, taskId: null })}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Tasks
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex-1 max-w-xs">
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: accentColors[500] }}
                />
              </div>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {todayCompleted}/{todayTotal} completed today
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setNewTaskOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium"
          style={{ backgroundColor: accentColors[500] }}
        >
          <Plus className="w-5 h-5" />
          Add Task
        </button>
      </div>

      {/* Views and Filters */}
      <div className={`flex flex-wrap items-center gap-2 p-3 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-white'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
        {(['today', 'upcoming', 'all', 'completed'] as TaskView[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              view === v
                ? 'text-white'
                : darkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            style={view === v ? { backgroundColor: accentColors[500] } : {}}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
        <div className="flex-1" />
        {allTags.length > 0 && (
          <select
            value={filterTag || ''}
            onChange={(e) => setFilterTag(e.target.value || null)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              darkMode
                ? 'bg-slate-700 border-slate-600 text-white'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            <option value="">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
        <select
          value={filterPriority || ''}
          onChange={(e) => setFilterPriority((e.target.value as Priority) || null)}
          className={`px-3 py-1.5 rounded-lg text-sm border ${
            darkMode
              ? 'bg-slate-700 border-slate-600 text-white'
              : 'bg-white border-slate-300 text-slate-700'
          }`}
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Tasks List */}
      <div className={`rounded-lg border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16">
            <CheckSquare className="w-16 h-16 mx-auto mb-4 text-slate-400" />
            <h3 className={`text-lg font-medium mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {view === 'completed' ? 'No completed tasks yet' : 'No tasks to show'}
            </h3>
            <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'} mb-4`}>
              {view === 'today'
                ? 'Enjoy your free time or add some tasks!'
                : view === 'completed'
                ? 'Complete some tasks to see them here'
                : 'Create your first task to get started'}
            </p>
            {view !== 'completed' && (
              <button
                onClick={() => setNewTaskOpen(true)}
                className="px-4 py-2 rounded-lg text-white font-medium"
                style={{ backgroundColor: accentColors[500] }}
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Add Task
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {filteredTasks.map((task, index) => (
              <div
                key={task.id}
                draggable
                onDragStart={() => handleDragStart(task)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                className={`group flex items-start gap-3 p-4 transition-colors ${
                  draggedTask?.id === task.id
                    ? 'opacity-50'
                    : dragOverIndex === index
                    ? 'border-t-2'
                    : ''
                } ${darkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}`}
                style={{ borderColor: dragOverIndex === index ? accentColors[500] : undefined }}
              >
                <div className="cursor-move opacity-0 group-hover:opacity-100 transition-opacity pt-0.5">
                  <GripVertical className="w-4 h-4 text-slate-400" />
                </div>

                <button
                  onClick={() => dispatch({ type: 'TOGGLE_TASK', payload: task.id })}
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    task.completed
                      ? 'border-green-500 bg-green-500'
                      : darkMode
                      ? 'border-slate-600 hover:border-slate-500'
                      : 'border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {task.completed && <Check className="w-3 h-3 text-white" />}
                </button>

                <div className="flex-1 min-w-0">
                  {editingTask === task.id ? (
                    <TaskEditForm
                      task={task}
                      dispatch={dispatch}
                      onClose={() => setEditingTask(null)}
                      darkMode={darkMode}
                    />
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex-1 ${task.completed ? 'line-through text-slate-500' : darkMode ? 'text-white' : 'text-slate-900'}`}
                        >
                          {task.title}
                        </span>
                        {task.recurring !== 'none' && (
                          <RefreshCw className="w-4 h-4 text-slate-400" />
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                          {task.dueDate}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        {task.tags.map((tag) => (
                          <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {task.subtasks.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {task.subtasks.map((sub) => (
                            <div key={sub.id} className="flex items-center gap-2 text-sm">
                              <button
                                onClick={() => {
                                  const updatedSubtasks = task.subtasks.map((s) =>
                                    s.id === sub.id ? { ...s, completed: !s.completed } : s
                                  );
                                  dispatch({ type: 'UPDATE_TASK', payload: { ...task, subtasks: updatedSubtasks } });
                                }}
                                className={`w-3 h-3 rounded border flex items-center justify-center ${
                                  sub.completed
                                    ? 'bg-green-500 border-green-500'
                                    : darkMode
                                    ? 'border-slate-600'
                                    : 'border-slate-300'
                                }`}
                              >
                                {sub.completed && <Check className="w-2 h-2 text-white" />}
                              </button>
                              <span className={sub.completed ? 'line-through text-slate-500' : darkMode ? 'text-slate-300' : 'text-slate-600'}>
                                {sub.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setFocusMode({ active: true, taskId: task.id })}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-600"
                  >
                    <Maximize2 className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    onClick={() => setEditingTask(task.id)}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-600"
                  >
                    <Edit3 className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    onClick={() => dispatch({ type: 'DELETE_TASK', payload: task.id })}
                    className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Task Modal */}
      {newTaskOpen && (
        <TaskModal
          dispatch={dispatch}
          onClose={() => setNewTaskOpen(false)}
          accentColors={accentColors}
          darkMode={darkMode}
          existingTags={allTags}
          nextOrder={state.tasks.length}
        />
      )}
    </div>
  );
}

function FocusModeView({
  task,
  dispatch,
  accentColors,
  darkMode,
  onClose,
}: {
  task: Task;
  dispatch: React.Dispatch<AppAction>;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  onClose: () => void;
}) {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (running) {
      interval = setInterval(() => setTime((t) => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  const handleComplete = () => {
    dispatch({ type: 'TOGGLE_TASK', payload: task.id });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-800"
      >
        <Minimize2 className="w-6 h-6 text-slate-400" />
      </button>

      <div className="text-center max-w-lg px-8">
        <div className="mb-8">
          <span className="text-sm uppercase tracking-wide text-slate-500">
            Focus Mode
          </span>
        </div>

        <h1 className="text-4xl font-bold mb-8 leading-tight text-slate-100">
          {task.title}
        </h1>

        {task.subtasks.length > 0 && (
          <div className="mb-8 space-y-2">
            {task.subtasks.map((sub) => (
              <button
                key={sub.id}
                onClick={() => {
                  const updatedSubtasks = task.subtasks.map((s) =>
                    s.id === sub.id ? { ...s, completed: !s.completed } : s
                  );
                  dispatch({ type: 'UPDATE_TASK', payload: { ...task, subtasks: updatedSubtasks } });
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  sub.completed
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded border flex items-center justify-center ${
                    sub.completed ? 'bg-green-500 border-green-500' : 'border-slate-600'
                  }`}
                >
                  {sub.completed && <Check className="w-3 h-3 text-white" />}
                </span>
                <span className={sub.completed ? 'line-through' : ''}>{sub.title}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mb-8">
          <div className="text-6xl font-mono font-bold text-white mb-4">
            {formatCountdown(time)}
          </div>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setRunning(!running)}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                running ? 'bg-slate-700 text-white' : 'text-white'
              }`}
              style={{ backgroundColor: running ? undefined : accentColors[500] }}
            >
              {running ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
            </button>
            <button
              onClick={() => setTime(0)}
              className="w-16 h-16 rounded-full bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600"
            >
              <RotateCcw className="w-6 h-6" />
            </button>
          </div>
        </div>

        <button
          onClick={handleComplete}
          className="px-8 py-3 rounded-lg text-white font-medium text-lg"
          style={{ backgroundColor: accentColors[500] }}
        >
          Mark Complete
        </button>
      </div>
    </div>
  );
}

function formatCountdown(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function TaskModal({
  dispatch,
  onClose,
  accentColors,
  darkMode,
  existingTags,
  nextOrder,
  initialTask,
}: {
  dispatch: React.Dispatch<AppAction>;
  onClose: () => void;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  existingTags: string[];
  nextOrder: number;
  initialTask?: Task;
}) {
  const [title, setTitle] = useState(initialTask?.title || '');
  const [priority, setPriority] = useState<Priority>(initialTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || formatDate(new Date()));
  const [tags, setTags] = useState<string[]>(initialTask?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [subtasks, setSubtasks] = useState<SubTask[]>(initialTask?.subtasks || []);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [recurring, setRecurring] = useState<RecurringType>(initialTask?.recurring || 'none');

  const handleAddTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleAddSubtask = () => {
    if (subtaskInput.trim()) {
      setSubtasks([...subtasks, { id: generateId(), title: subtaskInput.trim(), completed: false }]);
      setSubtaskInput('');
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    const task: Task = {
      id: initialTask?.id || generateId(),
      title,
      priority,
      dueDate,
      tags,
      subtasks,
      completed: initialTask?.completed || false,
      completedAt: initialTask?.completedAt,
      createdAt: initialTask?.createdAt || new Date().toISOString(),
      order: initialTask?.order ?? nextOrder,
      recurring,
    };

    if (initialTask) {
      dispatch({ type: 'UPDATE_TASK', payload: task });
    } else {
      dispatch({ type: 'ADD_TASK', payload: task });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-lg ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-2xl overflow-hidden animate-scale-in`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            {initialTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className={`w-full px-4 py-3 rounded-lg border text-lg ${
              darkMode
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
            autoFocus
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Recurring
            </label>
            <select
              value={recurring}
              onChange={(e) => setRecurring(e.target.value as RecurringType)}
              className={`w-full px-3 py-2 rounded-lg border ${
                darkMode
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              <option value="none">Not recurring</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm ${
                    darkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tag}
                  <button onClick={() => setTags(tags.filter((t) => t !== tag))}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTag(tagInput);
                }}
                placeholder="Add tag"
                className={`flex-1 px-3 py-2 rounded-lg border text-sm ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
                list="existing-tags"
              />
              <datalist id="existing-tags">
                {existingTags.filter((t) => !tags.includes(t)).map((tag) => (
                  <option key={tag} value={tag} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Subtasks
            </label>
            <div className="space-y-2 mb-2">
              {subtasks.map((sub) => (
                <div key={sub.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sub.completed}
                    onChange={() => {
                      setSubtasks(
                        subtasks.map((s) =>
                          s.id === sub.id ? { ...s, completed: !s.completed } : s
                        )
                      );
                    }}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span className={`flex-1 ${sub.completed ? 'line-through text-slate-500' : darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {sub.title}
                  </span>
                  <button onClick={() => setSubtasks(subtasks.filter((s) => s.id !== sub.id))}>
                    <X className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddSubtask();
                }}
                placeholder="Add subtask"
                className={`flex-1 px-3 py-2 rounded-lg border text-sm ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
              <button
                onClick={handleAddSubtask}
                className="px-3 py-2 rounded-lg border"
                style={{ borderColor: accentColors[500], color: accentColors[500] }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className={`flex justify-end gap-2 px-4 py-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}`}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="px-4 py-2 rounded-lg text-white font-medium disabled:opacity-50"
            style={{ backgroundColor: accentColors[500] }}
          >
            {initialTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TaskEditForm({
  task,
  dispatch,
  onClose,
  darkMode,
}: {
  task: Task;
  dispatch: React.Dispatch<AppAction>;
  onClose: () => void;
  darkMode: boolean;
}) {
  const [title, setTitle] = useState(task.title);

  const handleBlur = () => {
    if (title.trim()) {
      dispatch({ type: 'UPDATE_TASK', payload: { ...task, title } });
    }
    onClose();
  };

  return (
    <input
      type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleBlur();
        if (e.key === 'Escape') onClose();
      }}
      className={`w-full px-2 py-1 rounded border ${
        darkMode
          ? 'bg-slate-700 border-slate-600 text-white'
          : 'bg-white border-slate-300 text-slate-900'
      }`}
      autoFocus
    />
  );
}

// ============== POMODORO MODULE ==============
function Pomodoro({
  state,
  dispatch,
  accentColors,
  darkMode,
  settings,
}: {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
  settings: Settings;
}) {
  const [sessionType, setSessionType] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [timeLeft, setTimeLeft] = useState(settings.pomodoroWork * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [sound, setSound] = useState<keyof typeof SOUNDS | null>(null);
  const [notifications, setNotifications] = useState(true);
  const [linkedTask, setLinkedTask] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const whiteNoiseRef = useRef<AudioBufferSourceNode | null>(null);

  const duration = useMemo(() => {
    switch (sessionType) {
      case 'work': return settings.pomodoroWork * 60;
      case 'shortBreak': return settings.pomodoroShortBreak * 60;
      case 'longBreak': return settings.pomodoroLongBreak * 60;
    }
  }, [sessionType, settings]);

  useEffect(() => {
    setTimeLeft(duration);
    setIsRunning(false);
  }, [duration, sessionType]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (sound) {
      startSound(sound);
    }
    return () => {
      stopSound();
    };
  }, [sound]);

  const startSound = (type: keyof typeof SOUNDS) => {
    if (audioContextRef.current) {
      stopSound();
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioContextRef.current = new AudioContextClass();

    if (type === 'whiteNoise') {
      const bufferSize = 2 * audioContextRef.current.sampleRate;
      const noiseBuffer = audioContextRef.current.createBuffer(1, bufferSize, audioContextRef.current.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      whiteNoiseRef.current = audioContextRef.current.createBufferSource();
      whiteNoiseRef.current.buffer = noiseBuffer;
      whiteNoiseRef.current.loop = true;
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.gain.value = 0.1;
      whiteNoiseRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(audioContextRef.current.destination);
      whiteNoiseRef.current.start();
    } else {
      oscillatorRef.current = audioContextRef.current.createOscillator();
      gainNodeRef.current = audioContextRef.current.createGain();

      if (type === 'rain') {
        oscillatorRef.current.type = 'sawtooth';
        oscillatorRef.current.frequency.value = 100;
        gainNodeRef.current.gain.value = 0.05;
      } else {
        oscillatorRef.current.type = 'sine';
        oscillatorRef.current.frequency.value = 60;
        gainNodeRef.current.gain.value = 0.03;
      }

      oscillatorRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(audioContextRef.current.destination);
      oscillatorRef.current.start();
    }
  };

  const stopSound = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
    if (whiteNoiseRef.current) {
      whiteNoiseRef.current.stop();
      whiteNoiseRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const handleSessionComplete = useCallback(() => {
    setIsRunning(false);

    dispatch({
      type: 'ADD_POMODORO_SESSION',
      payload: {
        id: generateId(),
        type: sessionType,
        duration: duration,
        completedAt: new Date().toISOString(),
        taskId: linkedTask || undefined,
      },
    });

    if (notifications && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(sessionType === 'work' ? 'Pomodoro complete!' : 'Break over!', {
        body: sessionType === 'work' ? 'Time for a break' : 'Ready to focus?',
      });
    }

    if (sessionType === 'work') {
      const newCount = sessionCount + 1;
      setSessionCount(newCount);

      if (settings.autoStartBreaks) {
        if (newCount % settings.pomodoroLongBreakInterval === 0) {
          setSessionType('longBreak');
        } else {
          setSessionType('shortBreak');
        }
        setIsRunning(true);
      } else {
        if (newCount % settings.pomodoroLongBreakInterval === 0) {
          setSessionType('longBreak');
        } else {
          setSessionType('shortBreak');
        }
      }
    } else {
      if (settings.autoStartPomodoros) {
        setSessionType('work');
        setIsRunning(true);
      } else {
        setSessionType('work');
      }
    }
  }, [sessionType, duration, linkedTask, notifications, sessionCount, settings, dispatch]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      handleSessionComplete();
    }
  }, [timeLeft, isRunning, handleSessionComplete]);

  const progress = ((duration - timeLeft) / duration) * 100;

  const todaySessions = state.pomodoroSessions.filter((s) =>
    isToday(s.completedAt) && s.type === 'work'
  );

  const streak = useMemo(() => {
    let days = 0;
    const todayDate = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(todayDate);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const hasSession = state.pomodoroSessions.some(
        (s) => formatDate(new Date(s.completedAt)) === dateStr && s.type === 'work'
      );
      if (hasSession) {
        days++;
      } else if (i > 0) {
        break;
      }
    }
    return days;
  }, [state.pomodoroSessions]);

  useEffect(() => {
    if (notifications && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [notifications]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.code === 'Space' && !showSettings) {
      e.preventDefault();
      setIsRunning((r) => !r);
    }
  }, [showSettings]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Pomodoro Timer
          </h1>
          <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {todaySessions.length}/{settings.dailyPomodoroGoal} pomodoros today
          </p>
        </div>
        <div className="flex items-center gap-2">
          {streak > 0 && (
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-white'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <Zap className="w-4 h-4 text-amber-500" />
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {streak} day streak
              </span>
            </div>
          )}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}
          >
            <Settings className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer */}
        <div className={`lg:col-span-2 ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-8 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          {/* Session Type Selector */}
          <div className="flex justify-center gap-2 mb-8">
            {(['work', 'shortBreak', 'longBreak'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSessionType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sessionType === type
                    ? 'text-white'
                    : darkMode
                    ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                style={sessionType === type ? { backgroundColor: accentColors[500] } : {}}
              >
                {type === 'work' ? 'Focus' : type === 'shortBreak' ? 'Short Break' : 'Long Break'}
              </button>
            ))}
          </div>

          {/* Circular Timer */}
          <div className="flex justify-center mb-8">
            <div className="relative w-64 h-64">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="110"
                  fill="none"
                  stroke={darkMode ? '#334155' : '#e2e8f0'}
                  strokeWidth="12"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="110"
                  fill="none"
                  stroke={accentColors[500]}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 110}
                  strokeDashoffset={2 * Math.PI * 110 * (1 - progress / 100)}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-mono font-bold ${isRunning ? 'timer-pulse' : ''} ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {formatCountdown(timeLeft)}
                </span>
                <span className={`text-sm mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {sessionType === 'work' ? 'Focus Time' : 'Break Time'}
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-colors ${
                isRunning ? 'bg-slate-600 hover:bg-slate-700' : ''
              }`}
              style={{ backgroundColor: isRunning ? undefined : accentColors[500] }}
            >
              {isRunning ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
            </button>
            <button
              onClick={() => {
                setTimeLeft(duration);
                setIsRunning(false);
              }}
              className="w-16 h-16 rounded-full bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600"
            >
              <RotateCcw className="w-7 h-7" />
            </button>
          </div>

          {/* Sound & Notification Controls */}
          <div className="flex justify-center gap-4">
            <div className="flex items-center gap-2">
              {sound ? <Volume2 className="w-5 h-5 text-slate-500" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
              <select
                value={sound || ''}
                onChange={(e) => setSound(e.target.value as keyof typeof SOUNDS || null)}
                className={`px-3 py-1.5 rounded-lg text-sm border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                <option value="">No sound</option>
                {Object.entries(SOUNDS).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border ${
                notifications
                  ? darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                  : darkMode
                  ? 'bg-slate-700/50 border-slate-600 text-slate-500'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              {notifications ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              Notifications
            </button>
          </div>

          {/* Linked Task */}
          <div className="mt-6 flex items-center justify-center gap-2">
            <span className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Working on:
            </span>
            <select
              value={linkedTask || ''}
              onChange={(e) => setLinkedTask(e.target.value || null)}
              className={`px-3 py-1.5 rounded-lg text-sm border ${
                darkMode
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              <option value="">No task</option>
              {state.tasks
                .filter((t) => !t.completed)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Session History */}
        <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Today's Sessions
          </h2>
          {todaySessions.length === 0 ? (
            <div className="text-center py-8">
              <Timer className="w-12 h-12 mx-auto mb-3 text-slate-400" />
              <p className={`${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                No sessions yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todaySessions.map((session) => (
                <div
                  key={session.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: accentColors[100] }}
                  >
                    <Timer className="w-4 h-4" style={{ color: accentColors[600] }} />
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {session.taskId
                        ? state.tasks.find((t) => t.id === session.taskId)?.title || 'Focus Session'
                        : 'Focus Session'}
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      {formatDateTime(new Date(session.completedAt))}
                    </div>
                  </div>
                  <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {session.duration / 60}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className={`${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Timer Settings
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Focus (min)
              </label>
              <input
                type="number"
                value={settings.pomodoroWork}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { pomodoroWork: parseInt(e.target.value) || 25 },
                  })
                }
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
                min={1}
                max={60}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Short Break (min)
              </label>
              <input
                type="number"
                value={settings.pomodoroShortBreak}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { pomodoroShortBreak: parseInt(e.target.value) || 5 },
                  })
                }
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
                min={1}
                max={30}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Long Break (min)
              </label>
              <input
                type="number"
                value={settings.pomodoroLongBreak}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { pomodoroLongBreak: parseInt(e.target.value) || 15 },
                  })
                }
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
                min={1}
                max={60}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Daily Goal
              </label>
              <input
                type="number"
                value={settings.dailyPomodoroGoal}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { dailyPomodoroGoal: parseInt(e.target.value) || 8 },
                  })
                }
                className={`w-full px-3 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
                min={1}
                max={20}
              />
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoStartBreaks}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { autoStartBreaks: e.target.checked },
                  })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <span className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Auto-start breaks
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoStartPomodoros}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    payload: { autoStartPomodoros: e.target.checked },
                  })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <span className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Auto-start pomodoros
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

// ============== NOTES MODULE ==============
function Notes({
  state,
  dispatch,
  accentColors,
  darkMode,
}: {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
}) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newNoteOpen, setNewNoteOpen] = useState(false);

  const notes = useMemo(() => {
    let filtered = state.notes.filter((n) => !n.archived);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return filtered.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [state.notes, searchQuery]);

  const selectedNote = selectedNoteId
    ? state.notes.find((n) => n.id === selectedNoteId)
    : null;

  const wordCount = (content: string) => {
    return content.trim().split(/\s+/).filter(Boolean).length;
  };

  const readTime = (content: string) => {
    const words = wordCount(content);
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  const exportNote = (note: Note) => {
    const blob = new Blob([note.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddNote = (note: Note) => {
    dispatch({ type: 'ADD_NOTE', payload: note });
    setSelectedNoteId(note.id);
    setNewNoteOpen(false);
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Sidebar */}
      <div className={`w-64 flex-shrink-0 ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl border ${darkMode ? 'border-slate-700' : 'border-slate-200'} flex flex-col`}>
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h2 className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Notes
            </h2>
            <button
              onClick={() => setNewNoteOpen(true)}
              className="p-1.5 rounded-lg"
              style={{ backgroundColor: accentColors[100], color: accentColors[600] }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className={`w-full pl-8 pr-3 py-2 rounded-lg border text-sm ${
                darkMode
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                  : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {notes.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto mb-3 text-slate-400" />
              <p className={`text-sm ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                No notes yet
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedNoteId === note.id
                      ? darkMode
                        ? 'bg-slate-700'
                        : 'bg-slate-100'
                      : darkMode
                      ? 'hover:bg-slate-700/50'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {note.pinned && <Pin className="w-3 h-3 mt-0.5 text-slate-400 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium text-sm truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {note.title || 'Untitled'}
                      </div>
                      <div className={`text-xs truncate ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className={`flex-1 ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl border ${darkMode ? 'border-slate-700' : 'border-slate-200'} flex flex-col overflow-hidden`}>
        {selectedNote ? (
          <>
            {/* Toolbar */}
            <div className={`flex items-center gap-2 p-3 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <button
                onClick={() => document.execCommand('bold')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => document.execCommand('italic')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <div className={`w-px h-6 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
              <button
                onClick={() => document.execCommand('formatBlock', false, 'h1')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                onClick={() => document.execCommand('formatBlock', false, 'h2')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <div className={`w-px h-6 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
              <button
                onClick={() => document.execCommand('insertUnorderedList')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => document.execCommand('formatBlock', false, 'pre')}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Code Block"
              >
                <Code className="w-4 h-4" />
              </button>
              <div className="flex-1" />
              <button
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_NOTE',
                    payload: { ...selectedNote, pinned: !selectedNote.pinned },
                  })
                }
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
                  selectedNote.pinned ? 'text-amber-500' : darkMode ? 'text-slate-400' : 'text-slate-600'
                }`}
                title="Pin"
              >
                <Pin className="w-4 h-4" />
              </button>
              <button
                onClick={() => exportNote(selectedNote)}
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Export"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_NOTE',
                    payload: { ...selectedNote, archived: true },
                  })
                }
                className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}
                title="Archive"
              >
                <Archive className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  dispatch({ type: 'DELETE_NOTE', payload: selectedNote.id })
                }
                className="p-2 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Title */}
            <input
              type="text"
              value={selectedNote.title}
              onChange={(e) => {
                const updated = {
                  ...selectedNote,
                  title: e.target.value,
                  updatedAt: new Date().toISOString(),
                };
                dispatch({ type: 'UPDATE_NOTE', payload: updated });
              }}
              placeholder="Note title"
              className={`px-4 py-3 text-xl font-semibold bg-transparent outline-none border-b ${
                darkMode
                  ? 'border-slate-700 text-white placeholder-slate-500'
                  : 'border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />

            {/* Editor */}
            <div
              contentEditable
              suppressContentEditableWarning
              dangerouslySetInnerHTML={{ __html: selectedNote.content }}
              onBlur={(e) => {
                const updated = {
                  ...selectedNote,
                  content: e.currentTarget.innerHTML,
                  updatedAt: new Date().toISOString(),
                };
                dispatch({ type: 'UPDATE_NOTE', payload: updated });
              }}
              className={`flex-1 p-4 outline-none overflow-y-auto ${
                darkMode ? 'text-slate-300' : 'text-slate-700'
              }`}
              style={{ minHeight: '300px' }}
            />

            {/* Footer */}
            <div className={`flex items-center justify-between px-4 py-2 text-xs border-t ${
              darkMode ? 'border-slate-700 text-slate-500' : 'border-slate-200 text-slate-400'
            }`}>
              <span>{wordCount(selectedNote.content)} words</span>
              <span>{readTime(selectedNote.content)}</span>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-slate-400" />
              <h3 className={`text-lg font-medium mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Select a note to edit
              </h3>
              <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'} mb-4`}>
                or create a new one
              </p>
              <button
                onClick={() => setNewNoteOpen(true)}
                className="px-4 py-2 rounded-lg text-white font-medium"
                style={{ backgroundColor: accentColors[500] }}
              >
                <Plus className="w-4 h-4 inline mr-2" />
                New Note
              </button>
            </div>
          </div>
        )}
      </div>

      {/* New Note Modal */}
      {newNoteOpen && (
        <NewNoteModal
          onSave={handleAddNote}
          onClose={() => setNewNoteOpen(false)}
          accentColors={accentColors}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

function NewNoteModal({
  onSave,
  onClose,
  accentColors,
  darkMode,
}: {
  onSave: (note: Note) => void;
  onClose: () => void;
  accentColors: ReturnType<typeof getAccentColors>;
  darkMode: boolean;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-lg ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-2xl overflow-hidden animate-scale-in`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            New Note
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            className={`w-full px-4 py-3 rounded-lg border text-lg ${
              darkMode
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
            autoFocus
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing..."
            className={`w-full h-40 px-4 py-3 rounded-lg border resize-none ${
              darkMode
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
          />
        </div>

        <div className={`flex justify-end gap-2 px-4 py-3 border-t ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg ${darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}`}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave({
                id: generateId(),
                title: title || 'Untitled Note',
                content: content || '<p></p>',
                tags: [],
                pinned: false,
                archived: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }}
            className="px-4 py-2 rounded-lg text-white font-medium"
            style={{ backgroundColor: accentColors[500] }}
          >
            Create Note
          </button>
        </div>
      </div>
    </div>
  );
}
