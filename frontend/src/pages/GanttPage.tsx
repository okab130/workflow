import { useState, useMemo } from 'react';
import { Gantt, ViewMode } from 'gantt-task-react';
import type { Task } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import {
  Box, Paper, Typography, Button, ButtonGroup, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Select,
  FormControl, InputLabel, Stack, LinearProgress,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { mockTasks, mockUsers } from '../data/mockData';
import type { TaskDoc, TaskType } from '../types';

function docToGanttTask(doc: TaskDoc): Task {
  return {
    id: doc.id,
    name: doc.name,
    start: new Date(doc.start),
    end: new Date(doc.end),
    progress: doc.progress,
    type: doc.type as 'task' | 'milestone' | 'project',
    project: doc.parentId,
    dependencies: doc.dependencies,
    isDisabled: false,
    styles: {
      progressColor:
        doc.type === 'project' ? '#1976d2' :
        doc.type === 'milestone' ? '#9c27b0' : '#4caf50',
      progressSelectedColor:
        doc.type === 'project' ? '#1565c0' :
        doc.type === 'milestone' ? '#7b1fa2' : '#388e3c',
    },
  };
}

interface AddTaskForm {
  name: string;
  start: string;
  end: string;
  progress: number;
  type: TaskType;
  assigneeId: string;
}

export default function GanttPage() {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Month);
  const [tasks, setTasks] = useState<TaskDoc[]>(mockTasks);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTask, setEditTask] = useState<TaskDoc | null>(null);
  const [form, setForm] = useState<AddTaskForm>({
    name: '', start: '2025-04-01', end: '2025-04-30',
    progress: 0, type: 'task', assigneeId: 'u1',
  });

  const ganttTasks = useMemo(() => tasks.map(docToGanttTask), [tasks]);

  const handleTaskClick = (task: Task) => {
    const doc = tasks.find(t => t.id === task.id);
    if (doc) {
      setEditTask(doc);
      setForm({
        name: doc.name,
        start: doc.start,
        end: doc.end,
        progress: doc.progress,
        type: doc.type,
        assigneeId: doc.assigneeId,
      });
      setDialogOpen(true);
    }
  };

  const handleDateChange = (task: Task) => {
    setTasks(prev => prev.map(t =>
      t.id === task.id
        ? { ...t, start: task.start.toISOString().split('T')[0], end: task.end.toISOString().split('T')[0] }
        : t
    ));
  };

  const openAddDialog = () => {
    setEditTask(null);
    setForm({ name: '', start: '2025-04-01', end: '2025-04-30', progress: 0, type: 'task', assigneeId: 'u1' });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name) return;
    if (editTask) {
      setTasks(prev => prev.map(t => t.id === editTask.id ? { ...t, ...form } : t));
    } else {
      const newTask: TaskDoc = {
        id: `t${Date.now()}`,
        name: form.name,
        start: form.start,
        end: form.end,
        progress: form.progress,
        type: form.type,
        assigneeId: form.assigneeId,
        projectId: 'p1',
        dependencies: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => [...prev, newTask]);
    }
    setDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">ガントチャート</Typography>
        <Stack direction="row" spacing={2}>
          <ButtonGroup variant="outlined" size="small">
            {[ViewMode.Day, ViewMode.Week, ViewMode.Month].map(mode => (
              <Button
                key={mode}
                variant={viewMode === mode ? 'contained' : 'outlined'}
                onClick={() => setViewMode(mode)}
              >
                {mode === ViewMode.Day ? '日' : mode === ViewMode.Week ? '週' : '月'}
              </Button>
            ))}
          </ButtonGroup>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAddDialog}>
            タスク追加
          </Button>
        </Stack>
      </Box>

      {/* Task progress summary */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle2" mb={1}>プロジェクト進捗サマリー</Typography>
        <Stack spacing={1}>
          {tasks.filter(t => t.type === 'project').map(p => (
            <Box key={p.id}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">{p.name}</Typography>
                <Typography variant="body2">{p.progress}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={p.progress} sx={{ height: 8, borderRadius: 4 }} />
            </Box>
          ))}
        </Stack>
      </Paper>

      <Paper sx={{ p: 0, overflow: 'auto' }}>
        {ganttTasks.length > 0 && (
          <Gantt
            tasks={ganttTasks}
            viewMode={viewMode}
            onDateChange={handleDateChange}
            onDelete={(task) => setTasks(prev => prev.filter(t => t.id !== task.id))}
            onProgressChange={(task) =>
              setTasks(prev => prev.map(t => t.id === task.id ? { ...t, progress: task.progress } : t))
            }
            onClick={handleTaskClick}
            listCellWidth="180px"
            ganttHeight={400}
            locale="ja-JP"
          />
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editTask ? 'タスク編集' : '新規タスク追加'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="タスク名" fullWidth required
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>種別</InputLabel>
              <Select
                value={form.type}
                label="種別"
                onChange={e => setForm(f => ({ ...f, type: e.target.value as TaskType }))}
              >
                <MenuItem value="task">タスク</MenuItem>
                <MenuItem value="milestone">マイルストーン</MenuItem>
                <MenuItem value="project">プロジェクト</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="開始日" type="date" fullWidth
              value={form.start} onChange={e => setForm(f => ({ ...f, start: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="終了日" type="date" fullWidth
              value={form.end} onChange={e => setForm(f => ({ ...f, end: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="進捗 (%)" type="number" fullWidth
              inputProps={{ min: 0, max: 100 }}
              value={form.progress} onChange={e => setForm(f => ({ ...f, progress: Number(e.target.value) }))}
            />
            <FormControl fullWidth>
              <InputLabel>担当者</InputLabel>
              <Select
                value={form.assigneeId}
                label="担当者"
                onChange={e => setForm(f => ({ ...f, assigneeId: e.target.value }))}
              >
                {mockUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.displayName}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>キャンセル</Button>
          <Button variant="contained" onClick={handleSave}>保存</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
