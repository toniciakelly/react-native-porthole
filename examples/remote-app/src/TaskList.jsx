import { useState } from 'react';
import { Link } from 'react-router';
import { useTasks } from './store.jsx';
import { TitleEditor } from './TitleEditor.jsx';

export function TaskList() {
  const { tasks, dispatch } = useTasks();
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');

  return (
    <div className="tasks">
      {tasks.length === 0 && <p className="empty">No tasks left. Nice work.</p>}
      <ul className="task-list">
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? 'task done' : 'task'} data-testid={`task-${t.id}`}>
            <input
              type="checkbox"
              aria-label={`Mark "${t.title}" as ${t.done ? 'not done' : 'done'}`}
              checked={t.done}
              onChange={() => dispatch({ type: 'toggle', id: t.id })}
            />
            {editing === t.id ? (
              <TitleEditor
                initial={t.title}
                onCancel={() => setEditing(null)}
                onSave={(title) => {
                  dispatch({ type: 'rename', id: t.id, title });
                  setEditing(null);
                }}
              />
            ) : (
              <>
                <Link className="task-title" to={`/tasks/${t.id}`}>
                  <span>{t.title}</span>
                  <small>{t.due}</small>
                </Link>
                <button className="btn" aria-label={`Edit "${t.title}"`} onClick={() => setEditing(t.id)}>Edit</button>
                <button className="btn danger" aria-label={`Delete "${t.title}"`} onClick={() => dispatch({ type: 'remove', id: t.id })}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
      <form
        className="add-task"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) dispatch({ type: 'add', title: draft.trim() });
          setDraft('');
        }}
      >
        <input aria-label="New task" placeholder="Add a task" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="btn primary">Add</button>
      </form>
    </div>
  );
}
