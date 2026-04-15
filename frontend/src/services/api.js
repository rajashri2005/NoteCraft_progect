const API_URL = 'http://localhost:5001/api';

const request = async (url, options = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  return response.json();
};

export const getNotes = () => request('/notes');
export const getStats = () => request('/stats');
export const createNote = (note) => request('/notes', { method: 'POST', body: JSON.stringify(note) });
export const updateNote = (id, note) => request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(note) });
export const deleteNote = (id) => request(`/notes/${id}`, { method: 'DELETE' });
export const togglePin = (id, pinned) => request(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify({ pinned }) });
