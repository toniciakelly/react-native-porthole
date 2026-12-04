import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useTasks } from './store.jsx';
import { TitleEditor } from './TitleEditor.jsx';

export function TaskDetail() {
  const { id } = useParams();
  const { tasks, dispatch } = useTasks();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return (
      <div className="tasks">
        <Link className="back" to="/">&larr; All tasks</Link>
        <p className="empty">This task no longer exists.</p>
      </div>
    );
  }

  return (
    <div className="tasks detail" data-testid="task-detail">
      <Link className="back" to="/">&larr; All tasks</Link>
      {editing ? (
        <TitleEditor
          initial={task.title}
          onCancel={() => setEditing(false)}
          onSave={(title) => {
            dispatch({ type: 'rename', id: task.id, title });
            setEditing(false);
          }}
        />
      ) : (
        <h2 className={task.done ? 'done-title' : ''}>{task.title}</h2>
      )}
      <dl>
        <dt>Status</dt>
        <dd data-testid="detail-status">{task.done ? 'Done' : 'Not done'}</dd>
        <dt>Due</dt>
        <dd>{task.due}</dd>
        <dt>Notes</dt>
        <dd>{task.notes || 'No notes.'}</dd>
      </dl>
      <div className="detail-actions">
        <button className="btn primary" onClick={() => dispatch({ type: 'toggle', id: task.id })}>
          {task.done ? 'Mark as not done' : 'Mark as done'}
        </button>
        <button className="btn" onClick={() => setEditing(true)}>Edit title</button>
        <button
          className="btn danger"
          onClick={() => {
            dispatch({ type: 'remove', id: task.id });
            navigate('/');
          }}
        >
          Delete task
        </button>
      </div>
    </div>
  );
}
