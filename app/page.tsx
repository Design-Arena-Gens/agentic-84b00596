'use client';

import { useState, useEffect } from 'react';
import {
  Target,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  X,
  Sparkles,
  Calendar,
  TrendingUp,
  Zap,
  Moon,
  Sun,
  Coffee,
  Dumbbell,
  BookOpen,
  Briefcase
} from 'lucide-react';
import { format, startOfDay, differenceInHours } from 'date-fns';

interface Goal {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  category: string;
}

interface Routine {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  streak: number;
  category: string;
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

interface Suggestion {
  id: string;
  text: string;
  type: 'routine' | 'goal' | 'wellbeing' | 'productivity';
  icon: any;
}

export default function Home() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddRoutine, setShowAddRoutine] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Load from localStorage
    const savedGoals = localStorage.getItem('dailyAgentGoals');
    const savedRoutines = localStorage.getItem('dailyAgentRoutines');
    const savedTasks = localStorage.getItem('dailyAgentTasks');

    if (savedGoals) setGoals(JSON.parse(savedGoals));
    if (savedRoutines) setRoutines(JSON.parse(savedRoutines));
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    // Update time every minute
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('dailyAgentGoals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('dailyAgentRoutines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('dailyAgentTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    generateSuggestions();
  }, [goals, routines, tasks, currentTime]);

  const generateSuggestions = () => {
    const newSuggestions: Suggestion[] = [];
    const hour = currentTime.getHours();

    // Time-based suggestions
    if (hour >= 6 && hour < 9) {
      const morningRoutine = routines.find(r => r.time.startsWith('07') || r.time.startsWith('08'));
      if (morningRoutine && !morningRoutine.completed) {
        newSuggestions.push({
          id: 'morning-1',
          text: `Complete your morning routine: ${morningRoutine.title}`,
          type: 'routine',
          icon: Sun
        });
      } else {
        newSuggestions.push({
          id: 'morning-2',
          text: 'Start your day with a healthy breakfast',
          type: 'wellbeing',
          icon: Coffee
        });
      }
    }

    if (hour >= 9 && hour < 12) {
      const highPriorityTasks = tasks.filter(t => !t.completed && t.priority === 'high');
      if (highPriorityTasks.length > 0) {
        newSuggestions.push({
          id: 'work-1',
          text: `Focus on high-priority task: ${highPriorityTasks[0].title}`,
          type: 'productivity',
          icon: Zap
        });
      }
    }

    if (hour >= 12 && hour < 14) {
      newSuggestions.push({
        id: 'lunch-1',
        text: 'Take a break and have a nutritious lunch',
        type: 'wellbeing',
        icon: Coffee
      });
    }

    if (hour >= 14 && hour < 18) {
      const incompleteTasks = tasks.filter(t => !t.completed);
      if (incompleteTasks.length > 0) {
        newSuggestions.push({
          id: 'afternoon-1',
          text: `Make progress on: ${incompleteTasks[0].title}`,
          type: 'productivity',
          icon: Briefcase
        });
      }
    }

    if (hour >= 18 && hour < 21) {
      const exerciseGoal = goals.find(g => g.category === 'fitness');
      if (exerciseGoal && exerciseGoal.current < exerciseGoal.target) {
        newSuggestions.push({
          id: 'evening-1',
          text: 'Get some exercise to hit your fitness goal',
          type: 'goal',
          icon: Dumbbell
        });
      }
    }

    if (hour >= 21 && hour < 23) {
      newSuggestions.push({
        id: 'night-1',
        text: 'Wind down with some reading or reflection',
        type: 'wellbeing',
        icon: BookOpen
      });
      newSuggestions.push({
        id: 'night-2',
        text: 'Prepare for tomorrow and get good sleep',
        type: 'wellbeing',
        icon: Moon
      });
    }

    // Goal-based suggestions
    goals.forEach(goal => {
      const progress = (goal.current / goal.target) * 100;
      if (progress < 30) {
        newSuggestions.push({
          id: `goal-${goal.id}`,
          text: `Work on "${goal.title}" - you're at ${Math.round(progress)}%`,
          type: 'goal',
          icon: Target
        });
      }
    });

    // Routine-based suggestions
    const incompleteRoutines = routines.filter(r => !r.completed);
    if (incompleteRoutines.length > 0 && newSuggestions.length < 4) {
      newSuggestions.push({
        id: `routine-${incompleteRoutines[0].id}`,
        text: `Don't forget: ${incompleteRoutines[0].title}`,
        type: 'routine',
        icon: Clock
      });
    }

    setSuggestions(newSuggestions.slice(0, 5));
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    setGoals([...goals, { ...goal, id: Date.now().toString() }]);
    setShowAddGoal(false);
  };

  const addRoutine = (routine: Omit<Routine, 'id'>) => {
    setRoutines([...routines, { ...routine, id: Date.now().toString() }]);
    setShowAddRoutine(false);
  };

  const addTask = (task: Omit<Task, 'id'>) => {
    setTasks([...tasks, { ...task, id: Date.now().toString() }]);
    setShowAddTask(false);
  };

  const toggleRoutine = (id: string) => {
    setRoutines(routines.map(r =>
      r.id === id
        ? { ...r, completed: !r.completed, streak: !r.completed ? r.streak + 1 : r.streak }
        : r
    ));
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const updateGoalProgress = (id: string, value: number) => {
    setGoals(goals.map(g =>
      g.id === id ? { ...g, current: Math.min(value, g.target) } : g
    ));
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const deleteRoutine = (id: string) => {
    setRoutines(routines.filter(r => r.id !== id));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Daily Agent
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                {format(currentTime, 'EEEE, MMMM d, yyyy • h:mm a')}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="bg-white dark:bg-gray-800 rounded-lg px-4 py-2 shadow-md">
                <div className="text-sm text-gray-500 dark:text-gray-400">Tasks Done</div>
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {tasks.filter(t => t.completed).length}/{tasks.length}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg px-4 py-2 shadow-md">
                <div className="text-sm text-gray-500 dark:text-gray-400">Routines</div>
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {routines.filter(r => r.completed).length}/{routines.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Suggestions */}
        {suggestions.length > 0 && (
          <div className="mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-yellow-300" size={24} />
              <h2 className="text-2xl font-bold text-white">What to do next</h2>
            </div>
            <div className="grid gap-3">
              {suggestions.map((suggestion) => {
                const Icon = suggestion.icon;
                return (
                  <div
                    key={suggestion.id}
                    className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="text-white" size={20} />
                      <span className="text-white font-medium">{suggestion.text}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Goals */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="text-indigo-600 dark:text-indigo-400" size={24} />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Goals</h2>
              </div>
              <button
                onClick={() => setShowAddGoal(true)}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            {showAddGoal && (
              <AddGoalForm onAdd={addGoal} onCancel={() => setShowAddGoal(false)} />
            )}

            <div className="space-y-4">
              {goals.map((goal) => (
                <div key={goal.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{goal.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{goal.description}</p>
                    </div>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-300">
                        {goal.current} / {goal.target} {goal.unit}
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                        {Math.round((goal.current / goal.target) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <input
                    type="number"
                    value={goal.current}
                    onChange={(e) => updateGoalProgress(goal.id, parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                    min="0"
                    max={goal.target}
                  />
                </div>
              ))}
              {goals.length === 0 && !showAddGoal && (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  No goals yet. Click + to add one!
                </p>
              )}
            </div>
          </div>

          {/* Routines */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="text-purple-600 dark:text-purple-400" size={24} />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Routines</h2>
              </div>
              <button
                onClick={() => setShowAddRoutine(true)}
                className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            {showAddRoutine && (
              <AddRoutineForm onAdd={addRoutine} onCancel={() => setShowAddRoutine(false)} />
            )}

            <div className="space-y-3">
              {routines
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((routine) => (
                  <div
                    key={routine.id}
                    className={`border rounded-lg p-4 transition-all ${
                      routine.completed
                        ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleRoutine(routine.id)}
                        className="mt-1 flex-shrink-0"
                      >
                        {routine.completed ? (
                          <CheckCircle2 className="text-green-600 dark:text-green-400" size={24} />
                        ) : (
                          <Circle className="text-gray-400" size={24} />
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className={`font-semibold ${
                              routine.completed
                                ? 'text-gray-500 dark:text-gray-400 line-through'
                                : 'text-gray-900 dark:text-white'
                            }`}>
                              {routine.title}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {routine.time} • {routine.streak} day streak
                            </p>
                          </div>
                          <button
                            onClick={() => deleteRoutine(routine.id)}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {routines.length === 0 && !showAddRoutine && (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  No routines yet. Click + to add one!
                </p>
              )}
            </div>
          </div>

          {/* Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-green-600 dark:text-green-400" size={24} />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tasks</h2>
              </div>
              <button
                onClick={() => setShowAddTask(true)}
                className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            {showAddTask && (
              <AddTaskForm onAdd={addTask} onCancel={() => setShowAddTask(false)} />
            )}

            <div className="space-y-3">
              {tasks
                .sort((a, b) => {
                  const priorityOrder = { high: 0, medium: 1, low: 2 };
                  return priorityOrder[a.priority] - priorityOrder[b.priority];
                })
                .map((task) => (
                  <div
                    key={task.id}
                    className={`border rounded-lg p-4 transition-all ${
                      task.completed
                        ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="mt-1 flex-shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="text-green-600 dark:text-green-400" size={24} />
                        ) : (
                          <Circle className="text-gray-400" size={24} />
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className={`font-semibold ${
                              task.completed
                                ? 'text-gray-500 dark:text-gray-400 line-through'
                                : 'text-gray-900 dark:text-white'
                            }`}>
                              {task.title}
                            </h3>
                            <div className="flex gap-2 mt-1">
                              <span className={`text-xs px-2 py-1 rounded ${
                                task.priority === 'high'
                                  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                  : task.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                              }`}>
                                {task.priority}
                              </span>
                              <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                {task.category}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {tasks.length === 0 && !showAddTask && (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  No tasks yet. Click + to add one!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* App Integrations Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-blue-600 dark:text-blue-400" size={24} />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">App Integrations</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors cursor-pointer">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Todoist</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">Sync your tasks with Todoist</p>
              <button className="mt-3 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Connect
              </button>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-purple-500 dark:hover:border-purple-400 transition-colors cursor-pointer">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Google Calendar</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">Import events and routines</p>
              <button className="mt-3 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Connect
              </button>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-green-500 dark:hover:border-green-400 transition-colors cursor-pointer">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Notion</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">Export your goals and progress</p>
              <button className="mt-3 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Connect
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddGoalForm({ onAdd, onCancel }: { onAdd: (goal: Omit<Goal, 'id'>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('personal');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && target) {
      onAdd({
        title,
        description,
        target: parseInt(target),
        current: 0,
        unit,
        category
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
      <input
        type="text"
        placeholder="Goal title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
        required
      />
      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
      />
      <div className="flex gap-2 mb-2">
        <input
          type="number"
          placeholder="Target"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
          required
        />
        <input
          type="text"
          placeholder="Unit (e.g., hours, pages)"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
          required
        />
      </div>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
      >
        <option value="personal">Personal</option>
        <option value="fitness">Fitness</option>
        <option value="learning">Learning</option>
        <option value="work">Work</option>
      </select>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Add Goal
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600">
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddRoutineForm({ onAdd, onCancel }: { onAdd: (routine: Omit<Routine, 'id'>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState('morning');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && time) {
      onAdd({
        title,
        time,
        completed: false,
        streak: 0,
        category
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
      <input
        type="text"
        placeholder="Routine title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
        required
      />
      <input
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
        required
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
      >
        <option value="morning">Morning</option>
        <option value="afternoon">Afternoon</option>
        <option value="evening">Evening</option>
        <option value="night">Night</option>
      </select>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
          Add Routine
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600">
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddTaskForm({ onAdd, onCancel }: { onAdd: (task: Omit<Task, 'id'>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [category, setCategory] = useState('work');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title) {
      onAdd({
        title,
        completed: false,
        priority,
        category
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
      <input
        type="text"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
        required
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
      >
        <option value="high">High Priority</option>
        <option value="medium">Medium Priority</option>
        <option value="low">Low Priority</option>
      </select>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
      >
        <option value="work">Work</option>
        <option value="personal">Personal</option>
        <option value="shopping">Shopping</option>
        <option value="health">Health</option>
      </select>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          Add Task
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600">
          Cancel
        </button>
      </div>
    </form>
  );
}
