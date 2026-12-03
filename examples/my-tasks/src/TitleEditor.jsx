import { useState } from 'react';

// Inline editor used by both the list and the details page.
export function TitleEditor({ initial, onSave, onCancel }) {
  const [value, setValue] = useState(initial);
  const save = () => {
    const title = value.trim();
    if (title) onSave(title);
    else onCancel();
  };
  return (
    <form
      className="title-editor"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <input aria-label="Task title" autoFocus value={value} onChange={(e) => setValue(e.target.value)} />
      <button type="submit" className="btn primary">Save</button>
      <button type="button" className="btn" onClick={onCancel}>Cancel</button>
    </form>
  );
}
