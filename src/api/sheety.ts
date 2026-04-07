export const API_URL = 'https://api.sheety.co/e951906ba07212b9779321a15ff0cd93/test/taskData';

export interface Task {
  id?: number;
  taskName: string;
  department: string;
  assignee: string;
  status: string; // 'Pending', 'In Progress', 'Completed'
  priority: string; // 'Low', 'Medium', 'High'
}

export const fetchTasks = async (): Promise<Task[]> => {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Failed to fetch tasks');
  const data = await res.json();
  return data.taskData || [];
};

export const createTask = async (task: Omit<Task, 'id'>): Promise<Task> => {
  const body = { taskdatum: task }; // Sheety endpoint expects taskdatum
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('Failed to create task');
  const data = await res.json();
  return data.taskDatum || data.taskdatum;
};

export const updateTask = async (id: number, task: Partial<Task>): Promise<Task> => {
  const body = { taskdatum: task };
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('Failed to update task');
  const data = await res.json();
  return data.taskDatum || data.taskdatum;
};

export const deleteTask = async (id: number): Promise<void> => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete task');
};
