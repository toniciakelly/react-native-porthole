import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { TasksProvider } from './store.jsx';
import { TaskRoutes } from './TaskRoutes.jsx';
import './tasks.css';

// The normal myTasks website: its own header, its own address bar routing.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <TasksProvider>
      <header className="site-header">myTasks</header>
      <main className="site-main">
        <TaskRoutes />
      </main>
    </TasksProvider>
  </BrowserRouter>,
);
