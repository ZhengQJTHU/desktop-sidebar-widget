import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const allowedModules = new Set(['schedule', 'todo', 'pomodoro', 'countdown']);
const electronAPI = window.electronAPI || {
    minimize: () => {},
    close: () => {},
    openModule: () => {},
    onModuleClosed: () => () => {}
};

document.getElementById('reload-button')?.addEventListener('click', () => window.location.reload());
document.getElementById('minimize-button')?.addEventListener('click', () => electronAPI.minimize());
document.getElementById('close-button')?.addEventListener('click', () => electronAPI.close());

const params = new URLSearchParams(window.location.search);
const requestedModule = params.get('module');
const currentModule = allowedModules.has(requestedModule) ? requestedModule : null;

if (currentModule) {
    document.getElementById('window-title').innerText = currentModule.toUpperCase();
}

const playBeep = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(0.001, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.2, context.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.35);
        oscillator.addEventListener('ended', () => context.close());
    } catch {}
};

        const Icons = {
            Check: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
            Trash2: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>,
            Plus: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
            Book: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
            Clock: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
            List: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
            Hourglass: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 3h15"/><path d="M4.5 21h15"/><path d="M6 3v6a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/></svg>,
            Settings: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
            Minus: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
            ArrowUp: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
            ArrowDown: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>,
            Repeat: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>,
            CalendarDays: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>,
            Import: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
            MapPin: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
            Edit: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
            X: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
            PopOut: ({size=16, ...p}) => <svg width={size} height={size} {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        };

        const Card = ({ children, className = "", onPopOut }) => (
            <div className={`bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-xl p-3 shadow-sm mb-3 transition-all animate-fade-in ${className}`}>
                <div className="relative">
                    {children}
                    {onPopOut && !currentModule && (
                        <button 
                            onClick={onPopOut} 
                            className="absolute top-0 right-0 p-1 text-slate-500 hover:text-white transition-colors"
                            title="弹出独立窗口"
                        >
                            <Icons.PopOut size={14}/>
                        </button>
                    )}
                </div>
            </div>
        );

        const Button = ({ onClick, children, variant = "primary", size = "md", className = "", disabled = false, title="" }) => {
            const variants = {
                primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-900/20",
                secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200",
                danger: "bg-red-500/20 hover:bg-red-500/40 text-red-400",
                ghost: "bg-transparent hover:bg-slate-700/50 text-slate-400 hover:text-white"
            };
            const sizes = { sm: "p-1", md: "px-3 py-2" };
            return (
                <button onClick={onClick} disabled={disabled} title={title} className={`${variants[variant]} ${sizes[size]} rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}>
                    {children}
                </button>
            );
        };

        const Input = (props) => (
            <input {...props} className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-600" />
        );

        // 同步 Hook
        const useLocalStorage = (key, initialValue) => {
            const [storedValue, setStoredValue] = useState(() => {
                try { return JSON.parse(localStorage.getItem(key)) || initialValue; } catch { return initialValue; }
            });

            const setValue = (value) => {
                try {
                    const valueToStore = value instanceof Function ? value(storedValue) : value;
                    setStoredValue(valueToStore);
                    localStorage.setItem(key, JSON.stringify(valueToStore));
                } catch {}
            };

            useEffect(() => {
                const handleStorageChange = (e) => {
                    if (e.key === key) {
                        try {
                            setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue);
                        } catch {}
                    }
                };
                window.addEventListener('storage', handleStorageChange);
                return () => window.removeEventListener('storage', handleStorageChange);
            }, [key]);

            return [storedValue, setValue];
        };

        const PomodoroModule = ({ onPopOut }) => {
            const [timeLeft, setTimeLeft] = useState(25 * 60);
            const [isActive, setIsActive] = useState(false);
            const [mode, setMode] = useState('work'); 
            const [workDuration, setWorkDuration] = useLocalStorage('pomo_work_duration', 25);

            useEffect(() => {
                let interval = null;
                if (isActive && timeLeft > 0) {
                    interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
                } else if (timeLeft === 0) {
                    setIsActive(false);
                    playBeep();
                }
                return () => clearInterval(interval);
            }, [isActive, timeLeft]);

            useEffect(() => { if (!isActive && mode === 'work') setTimeLeft(workDuration * 60); }, [workDuration]);

            const toggleTimer = () => setIsActive(!isActive);
            
            const handleStepChange = (step) => {
                if (isActive || mode !== 'work') return;
                let newD = workDuration;
                if (step > 0) {
                    if (newD < 5) newD = 5; else newD += 5;
                } else {
                    if (newD <= 5) newD = 1; else newD -= 5;
                }
                setWorkDuration(Math.min(180, Math.max(1, newD)));
            };

            const handleWheel = (e) => {
                if (isActive || mode !== 'work') return;
                const delta = e.deltaY < 0 ? 1 : -1;
                setWorkDuration(prev => Math.min(180, Math.max(1, prev + delta)));
            };

            const resetTimer = (newMode) => {
                setIsActive(false);
                setMode(newMode);
                setTimeLeft(newMode === 'work' ? workDuration * 60 : 5 * 60);
            };
            const formatTime = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

            return (
                <Card onPopOut={onPopOut} className="relative overflow-hidden">
                    <div className="flex items-center gap-2 mb-3">
                        <Icons.Clock size={16} className="text-pink-400" /> 
                        <h3 className="text-slate-200 text-sm font-semibold">专注时钟</h3>
                    </div>
                    
                    <div className="flex flex-col items-center mb-4 relative z-10">
                        {!isActive && mode === 'work' && (
                            <div className="flex items-center justify-center gap-3 mb-2 opacity-80 hover:opacity-100 transition-opacity px-4 w-full animate-fade-in">
                                <button onClick={() => handleStepChange(-1)} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-blue-400"><Icons.Minus size={14}/></button>
                                <input 
                                    type="range" 
                                    min="1" max="120" step="1" 
                                    value={workDuration} 
                                    onChange={(e) => setWorkDuration(Number(e.target.value))}
                                    className="flex-1 h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <button onClick={() => handleStepChange(1)} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-blue-400"><Icons.Plus size={14}/></button>
                            </div>
                        )}

                        <div 
                            onWheel={handleWheel}
                            className={`text-5xl font-mono font-bold tracking-wider drop-shadow-md transition-all cursor-ns-resize select-none ${isActive ? 'scale-110' : 'scale-100'} ${mode === 'work' ? 'text-white' : 'text-green-400'}`}
                            title={!isActive && mode === 'work' ? "滚动鼠标滚轮可微调时间" : ""}
                        >
                            {formatTime(timeLeft)}
                        </div>
                        
                        <div className="text-xs text-slate-500 mt-1 tracking-widest uppercase flex items-center gap-2">
                            {mode === 'work' ? (
                                <>
                                    <span>FOCUS</span>
                                    {!isActive ? (
                                        <input 
                                            type="number" 
                                            value={workDuration} 
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value);
                                                if(!isNaN(val)) setWorkDuration(Math.min(180, Math.max(1, val)));
                                            }}
                                            className="bg-transparent border-b border-slate-700 w-8 text-center outline-none focus:border-blue-500 text-slate-400 focus:text-blue-400 appearance-none m-0 p-0"
                                        />
                                    ) : (
                                        <span className="w-8 text-center">{workDuration}</span>
                                    )}
                                    <span>MIN</span>
                                </>
                            ) : 'BREAK TIME'}
                        </div>
                    </div>
                    <div className="flex gap-2 justify-center z-10 relative">
                        <Button onClick={toggleTimer} variant={isActive ? "danger" : "primary"} className="w-20">
                            {isActive ? "暂停" : "开始"}
                        </Button>
                        <Button onClick={() => resetTimer(mode === 'work' ? 'break' : 'work')} variant="secondary" className="w-20">
                            {mode === 'work' ? '休息' : '重置'}
                        </Button>
                    </div>
                </Card>
            );
        };

        const TodoModule = ({ onPopOut }) => {
            const [todos, setTodos] = useLocalStorage('widget_todos_v7', []);
            const [input, setInput] = useState('');
            const [priority, setPriority] = useState('medium');
            const [editingId, setEditingId] = useState(null);
            const [editText, setEditText] = useState('');
            const dragItem = useRef(null);
            const dragOverItem = useRef(null);
            const priorityVal = { high: 3, medium: 2, low: 1 };

            const addTodo = () => {
                if (!input.trim()) return;
                const newTodo = { id: Date.now(), text: input, priority: priority }; 
                const newTodos = [...todos];
                let insertIdx = newTodos.findIndex(t => priorityVal[t.priority] <= priorityVal[priority]);
                if (insertIdx === -1) insertIdx = newTodos.length;
                newTodos.splice(insertIdx, 0, newTodo);
                setTodos(newTodos);
                setInput('');
            };

            const handleComplete = (id) => {
                setTodos(todos.map(t => t.id === id ? { ...t, completing: true } : t));
                setTimeout(() => setTodos(prev => prev.filter(t => t.id !== id)), 300);
            };

            const deleteTodo = (id) => setTodos(todos.filter(t => t.id !== id));

            const changePriority = (index, direction) => {
                const todo = todos[index];
                let newPriority = todo.priority;
                if (direction === 'up') {
                    if (todo.priority === 'low') newPriority = 'medium';
                    else if (todo.priority === 'medium') newPriority = 'high';
                    else return;
                } else {
                    if (todo.priority === 'high') newPriority = 'medium';
                    else if (todo.priority === 'medium') newPriority = 'low';
                    else return;
                }
                const newTodos = [...todos];
                newTodos.splice(index, 1);
                const updatedTodo = { ...todo, priority: newPriority };
                let insertIdx = newTodos.findIndex(t => priorityVal[t.priority] <= priorityVal[newPriority]);
                if (insertIdx === -1) insertIdx = newTodos.length;
                newTodos.splice(insertIdx, 0, updatedTodo);
                setTodos(newTodos);
            };

            const startEdit = (todo) => { setEditingId(todo.id); setEditText(todo.text); };
            const saveEdit = () => { if (!editText.trim()) return; setTodos(todos.map(t => t.id === editingId ? { ...t, text: editText } : t)); setEditingId(null); setEditText(''); };
            const cancelEdit = () => { setEditingId(null); setEditText(''); };

            const handleSort = () => {
                let _todos = [...todos];
                const draggedItemContent = _todos.splice(dragItem.current, 1)[0];
                const targetIndex = dragOverItem.current;
                _todos.splice(targetIndex, 0, draggedItemContent);
                let newPriority = draggedItemContent.priority;
                if (_todos.length > 1) {
                    if (targetIndex === 0) { newPriority = _todos[1].priority; } 
                    else { newPriority = _todos[targetIndex - 1].priority; }
                }
                draggedItemContent.priority = newPriority;
                setTodos(_todos);
                dragItem.current = null;
                dragOverItem.current = null;
            };

            const priorityStyles = {
                high: "text-red-400 border-red-500/30 hover:bg-red-500/10",
                medium: "text-blue-400 border-blue-500/30 hover:bg-blue-500/10",
                low: "text-green-400 border-green-500/30 hover:bg-green-500/10"
            };
            const priorityLabels = { high: "高", medium: "中", low: "低" };

            return (
                <Card onPopOut={onPopOut}>
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-slate-200 text-sm font-semibold flex items-center gap-2"><Icons.List size={16} className="text-blue-400" /> 待办清单</h3>
                        <span className="text-[10px] bg-slate-700/50 px-1.5 rounded text-slate-400">{todos.length}</span>
                    </div>
                    <div className="flex gap-2 mb-3">
                        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="任务名称..." onKeyDown={(e) => e.key === 'Enter' && addTodo()}/>
                        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="bg-slate-900/50 border border-slate-700 rounded-lg px-1 text-xs text-slate-300 outline-none w-16 appearance-none text-center cursor-pointer hover:border-blue-500">
                            <option value="high">高 🔥</option><option value="medium">中 ⚡</option><option value="low">低 ☕</option>
                        </select>
                        <Button onClick={addTodo} size="sm" className="aspect-square shrink-0"><Icons.Plus size={16} /></Button>
                    </div>
                    <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                        {todos.length === 0 && <div className="text-center text-slate-600 text-xs py-4">暂无任务</div>}
                        {todos.map((todo, index) => {
                            if (todo.id === editingId) {
                                return (
                                    <div key={todo.id} className="flex gap-1 items-center p-2 rounded-lg bg-slate-700/60 border border-blue-500/50 animate-fade-in">
                                        <input value={editText} onChange={e => setEditText(e.target.value)} className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white outline-none" onKeyDown={e => e.key === 'Enter' && saveEdit()} autoFocus />
                                        <button onClick={cancelEdit} className="text-slate-400 hover:text-white p-1"><Icons.X size={12}/></button>
                                        <button onClick={saveEdit} className="text-blue-400 hover:text-blue-300 p-1"><Icons.Check size={12}/></button>
                                    </div>
                                );
                            }
                            return (
                                <div key={todo.id} draggable onDragStart={(e) => { dragItem.current = index; e.target.style.opacity = '0.5'; }} onDragEnter={(e) => (dragOverItem.current = index)} onDragEnd={(e) => { e.target.style.opacity = '1'; handleSort(); }} onDragOver={(e) => e.preventDefault()} className={`draggable-item flex items-center gap-2 p-2 rounded-lg transition-all border-l-2 bg-slate-700/20 hover:bg-slate-700/40 group ${todo.completing ? 'animate-fade-out' : ''} ${priorityStyles[todo.priority].replace('text-', 'border-')}`}>
                                    <button onClick={() => handleComplete(todo.id)} className="p-1.5 rounded-full border border-slate-500 text-transparent hover:border-blue-400 hover:text-blue-400 flex-shrink-0 transition-all"><Icons.Check size={10} /></button>
                                    <span className="flex-1 text-sm truncate text-slate-200 select-none">{todo.text}</span>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${priorityStyles[todo.priority]} opacity-70`}>{priorityLabels[todo.priority]}</span>
                                    <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity -space-y-1">
                                        <button onClick={() => changePriority(index, 'up')} disabled={todo.priority === 'high'} className="text-slate-500 hover:text-white disabled:opacity-10 disabled:cursor-not-allowed p-0.5" title="提高优先级"><Icons.ArrowUp size={10} /></button>
                                        <button onClick={() => changePriority(index, 'down')} disabled={todo.priority === 'low'} className="text-slate-500 hover:text-white disabled:opacity-10 disabled:cursor-not-allowed p-0.5" title="降低优先级"><Icons.ArrowDown size={10} /></button>
                                    </div>
                                    <button onClick={() => startEdit(todo)} className="text-slate-500 hover:text-blue-400 p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100" title="编辑"><Icons.Edit size={12}/></button>
                                    <button onClick={() => deleteTodo(todo.id)} className="text-slate-500 hover:text-red-400 hover:bg-slate-700 p-1.5 rounded transition-colors" title="删除"><Icons.Trash2 size={14} /></button>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            );
        };

        const CountdownModule = ({ onPopOut }) => {
            const [events, setEvents] = useLocalStorage('widget_countdowns_v2', []);
            const [name, setName] = useState('');
            const [date, setDate] = useState('');
            const [editingId, setEditingId] = useState(null);
            const [editName, setEditName] = useState('');
            const [editDate, setEditDate] = useState('');

            const addEvent = () => { if (!name || !date) return; setEvents([...events, { id: Date.now(), name, date }]); setName(''); setDate(''); };
            const startEdit = (event) => { setEditingId(event.id); setEditName(event.name); setEditDate(event.date); };
            const saveEdit = () => { if (!editName || !editDate) return; setEvents(events.map(e => e.id === editingId ? { ...e, name: editName, date: editDate } : e)); setEditingId(null); };
            const cancelEdit = () => setEditingId(null);
            const getDaysLeft = (targetDateStr) => { if (!targetDateStr) return 0; const today = new Date(); today.setHours(0, 0, 0, 0); const [y, m, d] = targetDateStr.split('-').map(Number); const target = new Date(y, m - 1, d); const diff = target - today; return Math.ceil(diff / (1000 * 60 * 60 * 24)); };

            return (
                <Card onPopOut={onPopOut}>
                    <div className="flex items-center justify-between mb-3"><h3 className="text-slate-200 text-sm font-semibold flex items-center gap-2"><Icons.Hourglass size={16} className="text-purple-400" /> 倒数日</h3></div>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="col-span-2"><Input value={name} onChange={e => setName(e.target.value)} placeholder="事项名称" /></div>
                        <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                    <Button onClick={addEvent} variant="secondary" size="sm" className="w-full mb-3 text-xs">添加</Button>
                    <div className="space-y-2">
                        {events.map(event => {
                            const isEditing = event.id === editingId;
                            if (isEditing) {
                                return (
                                    <div key={event.id} className="flex flex-col gap-2 p-2 bg-slate-700/60 rounded-lg border border-purple-500/50 animate-fade-in">
                                        <input value={editName} onChange={e => setEditName(e.target.value)} className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white" />
                                        <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white" />
                                        <div className="flex justify-end gap-2">
                                            <button onClick={cancelEdit} className="text-xs text-slate-400 hover:text-white"><Icons.X size={12}/> 取消</button>
                                            <button onClick={saveEdit} className="text-xs text-white bg-purple-600 hover:bg-purple-500 px-2 py-0.5 rounded"><Icons.Check size={12}/> 保存</button>
                                        </div>
                                    </div>
                                );
                            }
                            const days = getDaysLeft(event.date);
                            return (
                                <div key={event.id} className="flex justify-between items-center p-2 bg-slate-700/30 rounded-lg relative group border border-slate-700/30 hover:bg-slate-700/50 transition-colors">
                                    <div><div className="text-sm text-slate-200 font-medium">{event.name}</div><div className="text-[10px] text-slate-500">{event.date}</div></div>
                                    <div className="flex items-center gap-2">
                                        <div className={`font-bold text-lg ${days < 0 ? 'text-slate-600' : days <= 3 ? 'text-red-400' : 'text-blue-400'}`}>{days < 0 ? '已过' : `${days}天`}</div>
                                        <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => startEdit(event)} className="text-slate-500 hover:text-blue-400 p-0.5" title="编辑"><Icons.Edit size={12}/></button>
                                            <button onClick={() => setEvents(events.filter(e => e.id !== event.id))} className="text-slate-500 hover:text-red-400 p-0.5" title="删除"><Icons.Trash2 size={12} /></button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            );
        };

        const ScheduleModule = ({ onPopOut }) => {
            const [weeklyTemplate, setWeeklyTemplate] = useLocalStorage('widget_schedule_weekly_v2', { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] });
            const [dailyOverrides, setDailyOverrides] = useLocalStorage('widget_schedule_overrides_v2', {});
            const [startTime, setStartTime] = useState('');
            const [endTime, setEndTime] = useState('');
            const [subject, setSubject] = useState('');
            const [location, setLocation] = useState('');
            const [isSettingsMode, setIsSettingsMode] = useState(false); 
            const [selectedDay, setSelectedDay] = useState(new Date().getDay()); 
            const [currentTime, setCurrentTime] = useState(new Date());
            const [importJson, setImportJson] = useState('');
            const [editingId, setEditingId] = useState(null);
            const [editForm, setEditForm] = useState({ startTime: '', endTime: '', subject: '', location: '' });
            const activeItemRef = useRef(null);
            const activeItemId = useMemo(() => {
                if(isSettingsMode) return null;
                const todayStr = getTodayString();
                const items = dailyOverrides[todayStr] || weeklyTemplate[new Date().getDay()] || [];
                const currentMins = currentTime.getHours() * 60 + currentTime.getMinutes();
                const active = items.find(item => {
                    const start = getMinutes(item.startTime);
                    const end = item.endTime ? getMinutes(item.endTime) : start + 40;
                    return currentMins >= start && currentMins < end;
                });
                return active ? active.id : null;
            }, [currentTime, isSettingsMode, dailyOverrides, weeklyTemplate]);

            useEffect(() => { const timer = setInterval(() => setCurrentTime(new Date()), 60000); return () => clearInterval(timer); }, []);
            useEffect(() => { if (activeItemRef.current) { activeItemRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, [activeItemId]); 

            const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
            function getTodayString() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };
            const getCurrentDisplayItems = () => { if (isSettingsMode) return weeklyTemplate[selectedDay] || []; const todayStr = getTodayString(); return dailyOverrides[todayStr] || weeklyTemplate[new Date().getDay()] || []; };
            const handleEditClick = (item) => { setEditingId(item.id); setEditForm({ startTime: item.startTime, endTime: item.endTime || '', subject: item.subject, location: item.location || '' }); };
            const handleCancelEdit = () => { setEditingId(null); setEditForm({ startTime: '', endTime: '', subject: '', location: '' }); };
            const handleSaveEdit = () => {
                if (!editForm.startTime || !editForm.subject) return;
                const updatedItem = { id: editingId, startTime: editForm.startTime, endTime: editForm.endTime, subject: editForm.subject, location: editForm.location };
                const sorter = (a, b) => a.startTime.localeCompare(b.startTime);
                if (isSettingsMode) {
                    const currentTemplate = weeklyTemplate[selectedDay] || [];
                    const newTemplate = currentTemplate.map(item => item.id === editingId ? updatedItem : item).sort(sorter);
                    setWeeklyTemplate({ ...weeklyTemplate, [selectedDay]: newTemplate });
                } else {
                    const todayStr = getTodayString();
                    const currentItems = getCurrentDisplayItems();
                    const newItems = currentItems.map(item => item.id === editingId ? updatedItem : item).sort(sorter);
                    setDailyOverrides({ ...dailyOverrides, [todayStr]: newItems });
                }
                setEditingId(null); setEditForm({ startTime: '', endTime: '', subject: '', location: '' });
            };
            const addClass = () => {
                if (!startTime || !endTime || !subject) return;
                const newItem = { id: Date.now(), startTime, endTime, subject, location }; 
                const sorter = (a, b) => a.startTime.localeCompare(b.startTime);
                if (isSettingsMode) {
                    const currentTemplate = weeklyTemplate[selectedDay] || [];
                    const newTemplate = [...currentTemplate, newItem].sort(sorter);
                    setWeeklyTemplate({ ...weeklyTemplate, [selectedDay]: newTemplate });
                } else {
                    const todayStr = getTodayString();
                    const currentItems = getCurrentDisplayItems();
                    const newItems = [...currentItems, newItem].sort(sorter);
                    setDailyOverrides({ ...dailyOverrides, [todayStr]: newItems });
                }
                setStartTime(''); setEndTime(''); setSubject(''); setLocation('');
            };
            const deleteClass = (id) => {
                if (isSettingsMode) {
                    const currentTemplate = weeklyTemplate[selectedDay] || [];
                    setWeeklyTemplate({ ...weeklyTemplate, [selectedDay]: currentTemplate.filter(item => item.id !== id) });
                } else {
                    const todayStr = getTodayString();
                    const currentItems = getCurrentDisplayItems();
                    setDailyOverrides({ ...dailyOverrides, [todayStr]: currentItems.filter(item => item.id !== id) });
                }
            };
            const clearAll = () => { if(confirm(isSettingsMode ? `确定要清空${weekDays[selectedDay]}的所有默认日程吗？` : '确定要清空今日的所有日程吗？')) { if (isSettingsMode) { setWeeklyTemplate({ ...weeklyTemplate, [selectedDay]: [] }); } else { const todayStr = getTodayString(); setDailyOverrides({ ...dailyOverrides, [todayStr]: [] }); } } };
            const handleImport = () => { try { const parsed = JSON.parse(importJson); if (typeof parsed === 'object' && parsed !== null) { setWeeklyTemplate(parsed); setImportJson(''); alert('周计划导入成功！'); } else alert('格式错误'); } catch (e) { alert('JSON 解析失败'); } };
            function getMinutes(timeStr) { if(!timeStr) return 0; const [h, m] = timeStr.split(':').map(Number); return h * 60 + m; };
            const currentTotalMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
            const displayItems = getCurrentDisplayItems();

            return (
                <Card onPopOut={onPopOut}>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2"><Icons.Book size={16} className="text-orange-400" /><h3 className="text-slate-200 text-sm font-semibold">{isSettingsMode ? '编辑周计划模板' : `今日日程 (${weekDays[new Date().getDay()]})`}</h3></div>
                        <div className="flex gap-1">
                            <button onClick={clearAll} className="p-1 rounded transition-colors text-slate-500 hover:text-red-400" title={isSettingsMode ? "清空该日模板" : "清空今日日程"}><Icons.Trash2 size={14}/></button>
                            <button onClick={() => setIsSettingsMode(!isSettingsMode)} className={`p-1 rounded transition-colors ${isSettingsMode ? 'bg-orange-500/20 text-orange-400' : 'text-slate-500 hover:text-slate-300'}`} title={isSettingsMode ? "返回今日视图" : "编辑周计划"}>{isSettingsMode ? <Icons.CalendarDays size={14} /> : <Icons.Repeat size={14} />}</button>
                        </div>
                    </div>
                    {isSettingsMode && (
                        <div className="flex justify-between mb-3 bg-slate-900/30 p-1 rounded-lg">{weekDays.map((day, idx) => (<button key={idx} onClick={() => setSelectedDay(idx)} className={`text-[10px] px-1.5 py-1 rounded transition-colors ${selectedDay === idx ? 'bg-orange-500 text-white' : 'text-slate-500 hover:text-slate-300'}`}>{day.replace('周', '')}</button>))}</div>
                    )}
                    <div className="flex gap-1 mb-3">
                        <div className="flex flex-col gap-1 w-20 shrink-0">
                            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="bg-slate-900/50 border border-slate-700 rounded px-1 py-0.5 text-[10px] text-slate-200 focus:border-orange-500"/>
                            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="bg-slate-900/50 border border-slate-700 rounded px-1 py-0.5 text-[10px] text-slate-200 focus:border-orange-500"/>
                        </div>
                        <div className="flex-1 flex flex-col gap-1">
                            <input type="text" value={subject} onChange={e => setSubject(e.target.value)} placeholder="事项内容" className="flex-1 bg-slate-900/50 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 h-6" onKeyDown={(e) => e.key === 'Enter' && addClass()}/>
                            <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="地点 (可选)" className="flex-1 bg-slate-900/50 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-400 focus:outline-none focus:border-orange-500 h-6" onKeyDown={(e) => e.key === 'Enter' && addClass()}/>
                        </div>
                        <Button onClick={addClass} size="sm" className="w-8 h-auto p-0"><Icons.Plus size={14}/></Button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar relative">
                        <div className="absolute left-[4.8rem] top-0 bottom-0 w-px bg-slate-700/50 z-0"></div>
                        {displayItems.length === 0 && <div className="text-center text-slate-600 text-xs py-4">{isSettingsMode ? '该日暂无默认安排' : '今日暂无安排'}</div>}
                        {displayItems.map((item) => {
                            if (item.id === editingId) {
                                return (
                                    <div key={item.id} className="bg-slate-700/60 border border-orange-500/50 rounded p-2 mb-2 relative z-20 flex flex-col gap-2 animate-fade-in">
                                        <div className="flex gap-1">
                                            <div className="flex flex-col gap-1 w-20 shrink-0">
                                                <input type="time" value={editForm.startTime} onChange={e => setEditForm({...editForm, startTime: e.target.value})} className="bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-[10px] text-white"/>
                                                <input type="time" value={editForm.endTime} onChange={e => setEditForm({...editForm, endTime: e.target.value})} className="bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-[10px] text-white"/>
                                            </div>
                                            <div className="flex-1 flex flex-col gap-1">
                                                <input type="text" value={editForm.subject} onChange={e => setEditForm({...editForm, subject: e.target.value})} className="bg-slate-900 border border-slate-600 rounded px-2 py-0.5 text-xs text-white h-6"/>
                                                <input type="text" value={editForm.location} onChange={e => setEditForm({...editForm, location: e.target.value})} className="bg-slate-900 border border-slate-600 rounded px-2 py-0.5 text-xs text-white h-6"/>
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button onClick={handleCancelEdit} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2 py-1 rounded bg-slate-800"><Icons.X size={12}/> 取消</button>
                                            <button onClick={handleSaveEdit} className="text-xs text-white bg-orange-600 hover:bg-orange-500 flex items-center gap-1 px-2 py-1 rounded"><Icons.Check size={12}/> 保存</button>
                                        </div>
                                    </div>
                                );
                            }
                            const startMins = getMinutes(item.startTime);
                            const endMins = item.endTime ? getMinutes(item.endTime) : startMins + 40; 
                            const isActive = !isSettingsMode && (currentTotalMinutes >= startMins && currentTotalMinutes < endMins);
                            const isPast = !isSettingsMode && (currentTotalMinutes >= endMins);
                            return (
                                <div key={item.id} ref={isActive ? activeItemRef : null} className={`flex items-center gap-2 relative z-10 transition-all duration-500 group ${isActive ? 'scale-[1.02]' : ''} ${isPast ? 'opacity-40 grayscale' : 'opacity-100'}`}>
                                    <div className="w-[4.5rem] flex flex-col items-end shrink-0"><span className={`text-xs font-mono font-bold leading-none ${isActive ? 'text-orange-400' : 'text-slate-400'}`}>{item.startTime}</span><span className="text-[10px] font-mono text-slate-600 leading-none mt-0.5">{item.endTime || '-'}</span></div>
                                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ring-4 ring-slate-800 transition-colors duration-500 ${isActive ? 'bg-orange-500 animate-pulse' : (isPast ? 'bg-slate-600' : 'bg-slate-500')}`}></div>
                                    <div className={`flex-1 border rounded px-3 py-2 flex justify-between items-center transition-all duration-500 ${isActive ? 'bg-orange-500/10 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.1)] animate-pulse-active' : 'bg-slate-700/30 border-slate-700/50'}`}>
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-sm font-medium truncate ${isActive ? 'text-orange-100' : 'text-slate-200'}`}>{item.subject}</div>
                                            {item.location && <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 truncate"><Icons.MapPin size={9} /> {item.location}</div>}
                                            {isActive && <div className="text-[10px] text-orange-400 mt-0.5 font-bold uppercase tracking-wider">进行中</div>}
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                                            <button onClick={() => handleEditClick(item)} className="text-slate-500 hover:text-blue-400 p-1 transition-colors" title="编辑"><Icons.Edit size={12} /></button>
                                            <button onClick={() => deleteClass(item.id)} className="text-slate-500 hover:text-red-400 p-1 transition-colors" title="删除"><Icons.Trash2 size={12} /></button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {isSettingsMode && (
                        <div className="mt-3 pt-2 border-t border-slate-700/50">
                            <details className="group">
                                <summary className="text-[10px] text-slate-500 cursor-pointer list-none flex items-center gap-1 hover:text-orange-400"><Icons.Import size={10}/> 导入整周 JSON</summary>
                                <div className="mt-2">
                                    <div className="text-[10px] text-slate-500 mb-1">格式: "startTime", "endTime", "location" (可选)</div>
                                    <textarea value={importJson} onChange={e => setImportJson(e.target.value)} className="w-full h-20 bg-slate-900/50 border border-slate-700 rounded p-2 text-[10px] text-slate-300 font-mono" placeholder='{"1": [{"id":1, "startTime":"08:00", "endTime":"09:40", "subject":"早课", "location":"3A101"}], ...}'></textarea>
                                    <Button onClick={handleImport} size="sm" className="w-full mt-1 text-xs">确认导入</Button>
                                </div>
                            </details>
                        </div>
                    )}
                </Card>
            );
        };

        const App = () => {
            const [modules, setModules] = useLocalStorage('widget_modules_v4', { schedule: true, todo: true, pomodoro: true, countdown: true });
            const [detachedModules, setDetachedModules] = useState({}); 
            const [showSettings, setShowSettings] = useState(false);
            const [opacity, setOpacity] = useLocalStorage('widget_opacity', 90);

            useEffect(() => { 
                document.body.style.backgroundColor = `rgba(15, 23, 42, ${opacity / 100})`; 
                const handleModuleClosed = (moduleKey) => {
                    setDetachedModules(prev => {
                        const newState = { ...prev };
                        delete newState[moduleKey];
                        return newState;
                    });
                };
                const unsubscribe = electronAPI.onModuleClosed(handleModuleClosed);
                return unsubscribe;
            }, [opacity]);

            if (currentModule) {
                return (
                    <div className="h-full p-4 flex flex-col">
                        {currentModule === 'schedule' && <ScheduleModule />}
                        {currentModule === 'todo' && <TodoModule />}
                        {currentModule === 'pomodoro' && <PomodoroModule />}
                        {currentModule === 'countdown' && <CountdownModule />}
                    </div>
                );
            }

            const handlePopOut = (key) => {
                setDetachedModules(prev => ({ ...prev, [key]: true }));
                electronAPI.openModule(key);
            };

            const renderModule = (key, Component) => {
                if (!modules[key]) return null;
                if (detachedModules[key]) {
                    return (
                        <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-4 mb-3 text-center flex flex-col items-center justify-center h-24 animate-fade-in">
                            <span className="text-slate-500 text-xs mb-1">此模块正在独立窗口运行</span>
                            <button onClick={() => {}} className="text-blue-400 text-xs hover:underline cursor-default">关闭子窗口以恢复</button>
                        </div>
                    );
                }
                return <Component onPopOut={() => handlePopOut(key)} />;
            };

            return (
                <div className="space-y-3 pb-8">
                    {showSettings && (
                        <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-xl p-3 animate-fade-in">
                            <h4 className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">模块管理</h4>
                            <div className="grid grid-cols-2 gap-2 mb-3">
                                {[{ key: 'schedule', label: '日程表', icon: Icons.Book }, { key: 'todo', label: '待办', icon: Icons.List }, { key: 'pomodoro', label: '番茄钟', icon: Icons.Clock }, { key: 'countdown', label: '倒数日', icon: Icons.Hourglass }].map(({ key, label, icon: Icon }) => (
                                    <button key={key} onClick={() => setModules({...modules, [key]: !modules[key]})} className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors border ${modules[key] ? 'bg-blue-500/20 border-blue-500/50 text-blue-300' : 'bg-slate-700/30 border-slate-700 text-slate-500'}`}><Icon size={12} /> {label}</button>
                                ))}
                            </div>
                            <div className="mt-3 pt-2 border-t border-slate-700/50">
                                <div className="flex justify-between items-center mb-2"><span className="text-xs text-slate-400">背景不透明度</span><span className="text-xs font-mono text-blue-400">{opacity}%</span></div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setOpacity(Math.max(30, opacity - 5))} className="w-6 h-6 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded text-slate-200 text-sm">-</button>
                                    <input type="range" min="30" max="100" step="1" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"/>
                                    <button onClick={() => setOpacity(Math.min(100, opacity + 5))} className="w-6 h-6 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded text-slate-200 text-sm">+</button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {renderModule('schedule', ScheduleModule)}
                    {renderModule('todo', TodoModule)}
                    {renderModule('pomodoro', PomodoroModule)}
                    {renderModule('countdown', CountdownModule)}

                    <div className="fixed bottom-3 right-3 z-50"><button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-full shadow-lg backdrop-blur-sm border transition-all ${showSettings ? 'bg-blue-600 border-blue-500 text-white rotate-90' : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'}`}><Icons.Settings size={16} /></button></div>
                </div>
            );
        };

const root = createRoot(document.getElementById('root'));
root.render(<App />);
