import { createContext, useContext, useEffect, useReducer } from 'react';

// All data is mocked. Tasks start from this list and changes are kept in the
// browser's local storage, so there is no server.
const SEED = [
  { id: 't1', title: 'Review pull request', done: false, due: 'Today, 10:00', notes: 'Check the federation shell changes and leave comments.' },
  { id: 't2', title: 'Book dentist appointment', done: false, due: 'Today, 12:30', notes: 'Ask for a morning slot next week.' },
  { id: 't3', title: 'Send weekly status email', done: true, due: 'Today, 15:00', notes: 'Include the simulator test results.' },
  { id: 't4', title: 'Pick up groceries', done: false, due: 'Today, 18:00', notes: 'Milk, eggs, coffee, apples.' },
];
const KEY = 'myTasks.v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return SEED;
}

function reducer(tasks, action) {
  switch (action.type) {
    case 'toggle':
      return tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case 'rename':
      return tasks.map((t) => (t.id === action.id ? { ...t, title: action.title } : t));
    case 'remove':
      return tasks.filter((t) => t.id !== action.id);
    case 'add':
      return [...tasks, { id: `t${Date.now()}`, title: action.title, done: false, due: 'No due time', notes: '' }];
    case 'reset':
      return SEED;
    default:
      return tasks;
  }
}

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {}
  }, [tasks]);
  return <TasksContext.Provider value={{ tasks, dispatch }}>{children}</TasksContext.Provider>;
}

export const useTasks = () => useContext(TasksContext);
