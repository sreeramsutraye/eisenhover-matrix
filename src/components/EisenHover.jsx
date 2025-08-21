// UrgentImportantMatrix.js
import React, { useState } from 'react';
import './EisenHover.css';

const UrgentImportantMatrix = () => {
  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [deletedTasks, setDeletedTasks] = useState([]);
  const [finishedTasks, setFinishedTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedFrom, setDraggedFrom] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    endDate: '',
    quadrant: 'urgent-important'
  });

  const quadrants = [
    { id: 'urgent-important', title: 'Urgent & Important', subtitle: 'Do First', className: 'quadrant urgent-important' },
    { id: 'not-urgent-important', title: 'Not Urgent & Important', subtitle: 'Schedule', className: 'quadrant not-urgent-important' },
    { id: 'urgent-not-important', title: 'Urgent & Not Important', subtitle: 'Delegate', className: 'quadrant urgent-not-important' },
    { id: 'not-urgent-not-important', title: 'Not Urgent & Not Important', subtitle: 'Eliminate', className: 'quadrant not-urgent-not-important' }
  ];

  const buckets = [
    { id: 'archived', title: 'Archived', tasks: archivedTasks, className: 'bucket archived' },
    { id: 'finished', title: 'Finished', tasks: finishedTasks, className: 'bucket finished' },
    { id: 'deleted', title: 'Deleted', tasks: deletedTasks, className: 'bucket deleted' }
  ];

  // Save to localStorage
  const saveToLocalStorage = () => {
    const data = {
      tasks,
      archivedTasks,
      deletedTasks,
      finishedTasks
    };
    localStorage.setItem('urgentImportantMatrix', JSON.stringify(data));
  };

  // Load from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('urgentImportantMatrix');
    if (saved) {
      const data = JSON.parse(saved);
      setTasks(data.tasks || []);
      setArchivedTasks(data.archivedTasks || []);
      setDeletedTasks(data.deletedTasks || []);
      setFinishedTasks(data.finishedTasks || []);
    }
  }, []);

  // Save whenever tasks change
  React.useEffect(() => {
    saveToLocalStorage();
  }, [tasks, archivedTasks, deletedTasks, finishedTasks]);

  const handleSubmit = () => {
    if (!formData.title.trim()) return;
    const newTask = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString()
    };
    setTasks([...tasks, newTask]);
    setFormData({ title: '', description: '', endDate: '', quadrant: 'urgent-important' });
    setShowForm(false);
  };

  const handleDragStart = (e, task, source) => {
    setDraggedTask(task);
    setDraggedFrom(source);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetQuadrant, targetBucket) => {
    e.preventDefault();
    if (!draggedTask) return;

    // Remove task from source
    if (draggedFrom === 'tasks') {
      setTasks(tasks.filter(t => t.id !== draggedTask.id));
    } else if (draggedFrom === 'archived') {
      setArchivedTasks(archivedTasks.filter(t => t.id !== draggedTask.id));
    } else if (draggedFrom === 'finished') {
      setFinishedTasks(finishedTasks.filter(t => t.id !== draggedTask.id));
    } else if (draggedFrom === 'deleted') {
      setDeletedTasks(deletedTasks.filter(t => t.id !== draggedTask.id));
    }

    // Add task to target
    if (targetQuadrant) {
      const updatedTask = { ...draggedTask, quadrant: targetQuadrant };
      setTasks(prev => [...prev.filter(t => t.id !== draggedTask.id), updatedTask]);
    } else if (targetBucket === 'archived') {
      setArchivedTasks(prev => [...prev, draggedTask]);
    } else if (targetBucket === 'finished') {
      setFinishedTasks(prev => [...prev, draggedTask]);
    } else if (targetBucket === 'deleted') {
      setDeletedTasks(prev => [...prev, draggedTask]);
    }

    setDraggedTask(null);
    setDraggedFrom(null);
  };

  const TaskCard = ({ task, source }) => {
    const isOverdue = new Date(task.endDate) < new Date();
    
    return (
      <div
        draggable
        onDragStart={(e) => handleDragStart(e, task, source)}
        className={`task-card ${isOverdue ? 'overdue' : ''}`}
      >
        <div className="task-header">
          <h4 className="task-title">{task.title}</h4>
        </div>
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        {task.endDate && (
          <div className={`task-date ${isOverdue ? 'overdue-date' : ''}`}>
            📅 {new Date(task.endDate).toLocaleDateString()}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="matrix-container">
      <div className="matrix-content">
        <div className="header">
          <div className="header-text">
            <h1>Urgent-Important Matrix</h1>
            <p>Organize your tasks using the Eisenhower Matrix</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="new-task-btn"
          >
            ➕ New Task
          </button>
        </div>

        {/* Task Creation Form */}
        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Create New Task</h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="close-btn"
                >
                  ✕
                </button>
              </div>
              <div className="form-container">
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Task title"
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Task description"
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Initial Quadrant</label>
                  <select
                    value={formData.quadrant}
                    onChange={(e) => setFormData({...formData, quadrant: e.target.value})}
                  >
                    {quadrants.map(q => (
                      <option key={q.id} value={q.id}>{q.title}</option>
                    ))}
                  </select>
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="submit-btn"
                  >
                    Create Task
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Matrix Grid */}
        <div className="matrix-grid">
          {quadrants.map((quadrant) => (
            <div
              key={quadrant.id}
              className={quadrant.className}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, quadrant.id)}
            >
              <div className="quadrant-header">
                <h3>{quadrant.title}</h3>
                <p>{quadrant.subtitle}</p>
              </div>
              <div className="tasks-container">
                {tasks
                  .filter(task => task.quadrant === quadrant.id)
                  .map(task => (
                    <TaskCard key={task.id} task={task} source="tasks" />
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Buckets */}
        <div className="buckets-grid">
          {buckets.map((bucket) => (
            <div
              key={bucket.id}
              className={bucket.className}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, null, bucket.id)}
            >
              <div className="bucket-header">
                <h3>{bucket.title} ({bucket.tasks.length})</h3>
              </div>
              <div className="tasks-container">
                {bucket.tasks.map(task => (
                  <TaskCard key={task.id} task={task} source={bucket.id} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="instructions">
          <h3>How to use:</h3>
          <ul>
            <li>• Click "New Task" to create a task with title, description, and end date</li>
            <li>• Drag and drop tasks between quadrants to reorganize them</li>
            <li>• Move completed tasks to "Finished", outdated tasks to "Archived", or unwanted tasks to "Deleted"</li>
            <li>• Tasks can be moved back from buckets to the matrix quadrants</li>
            <li>• Overdue tasks are highlighted in red</li>
            <li>• All data is automatically saved to your browser's local storage</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UrgentImportantMatrix;