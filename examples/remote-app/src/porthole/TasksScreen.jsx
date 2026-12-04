import { useEffect } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { TasksProvider, useTasks } from '../store.jsx';
import { TaskRoutes } from '../TaskRoutes.jsx';
import '../tasks.css';

// The wrapper file for the mobile app. It supplies what the website normally
// wraps around the screens: the data store and a router. The router keeps its
// pages in memory, so tapping into a task's details stays inside the WebView.
//
// `host` is supplied by the Porthole shell. The screens themselves are unchanged.
function ReportToHost({ host }) {
  const { tasks } = useTasks();
  const location = useLocation();
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  useEffect(() => {
    host.emit('tasks-changed', { total, done });
  }, [host, total, done]);
  useEffect(() => {
    host.emit('page-changed', { path: location.pathname });
  }, [host, location.pathname]);
  return null;
}

export default function TasksScreen({ host, initialPath = '/' }) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <TasksProvider>
        <ReportToHost host={host} />
        <TaskRoutes />
      </TasksProvider>
    </MemoryRouter>
  );
}
