import { Route, Routes } from 'react-router';
import { TaskList } from './TaskList.jsx';
import { TaskDetail } from './TaskDetail.jsx';

export function TaskRoutes() {
  return (
    <Routes>
      <Route path="/" element={<TaskList />} />
      <Route path="/tasks/:id" element={<TaskDetail />} />
    </Routes>
  );
}
