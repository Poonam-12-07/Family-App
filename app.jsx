const { useState, useEffect } = React;
const { Calendar, Trash2, Check, Plus } = lucide;

// Custom hook for local storage
function useLocalStorage(key, initialValue) {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    const setValue = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error(error);
        }
    };

    return [storedValue, setValue];
}

function TodoList({ title, themeClass, storageKey }) {
    const [items, setItems] = useLocalStorage(storageKey, []);
    const [newItemText, setNewItemText] = useState('');
    const [newItemDate, setNewItemDate] = useState('');

    const handleAddItem = (e) => {
        e.preventDefault();
        if (!newItemText.trim()) return;

        const newItem = {
            id: Date.now().toString(),
            text: newItemText.trim(),
            date: newItemDate || null,
            completed: false
        };

        setItems([...items, newItem]);
        setNewItemText('');
        setNewItemDate('');
    };

    const toggleItem = (id) => {
        setItems(items.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        ));
    };

    const deleteItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    // Initialize Lucide icons after render
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    });

    return (
        <div className={`theme-${themeClass}`}>
            <div className="column-title-box">
                <h2>{title}</h2>
            </div>

            <div className="glass-container">
                <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="input-group">
                        <input
                            type="text"
                            className="glass-input"
                            placeholder="New Item"
                            value={newItemText}
                            onChange={(e) => setNewItemText(e.target.value)}
                        />
                        <button type="submit" className="add-btn">
                            Add Item
                        </button>
                    </div>

                    <div className="input-group">
                        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.4)', borderRadius: '8px', padding: '0 10px' }}>
                            <i data-lucide="calendar" className="lucide"></i>
                            <span style={{ fontSize: '0.8rem', marginLeft: '5px', fontWeight: 'bold', color: '#666' }}>Due Date</span>
                        </div>
                        <input
                            type="date"
                            className="glass-input"
                            style={{ flex: 1 }}
                            value={newItemDate}
                            onChange={(e) => setNewItemDate(e.target.value)}
                        />
                    </div>
                </form>

                <div className="items-list">
                    {items.map(item => (
                        <div key={item.id} className={`todo-item ${item.completed ? 'completed' : ''}`}>
                            <div
                                className={`checkbox-custom ${item.completed ? 'checked' : ''}`}
                                onClick={() => toggleItem(item.id)}
                            >
                                {item.completed && <i data-lucide="check" className="lucide" style={{ color: '#8cd694' }}></i>}
                            </div>

                            <div className="item-content">
                                <span className="item-text">{item.text}</span>
                                {item.date && (
                                    <span className="item-date">
                                        <i data-lucide="calendar" className="lucide" style={{ width: '12px', height: '12px' }}></i>
                                        Due: {new Date(item.date).toLocaleDateString()}
                                    </span>
                                )}
                            </div>

                            <button className="delete-btn" onClick={() => deleteItem(item.id)}>
                                <i data-lucide="trash-2" className="lucide"></i>
                            </button>
                        </div>
                    ))}

                    {items.length === 0 && (
                        <div style={{ textAlign: 'center', opacity: 0.5, marginTop: '20px', fontStyle: 'italic' }}>
                            No items yet. Add one above!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function App() {
    return (
        <div>
            <div className="main-header-container">
                <div className="main-header">
                    <h1>Family Planning and meal prep</h1>
                </div>
            </div>

            <div className="columns-container">
                <TodoList
                    title="To - Do"
                    themeClass="todo"
                    storageKey="todo-items-general"
                />
                <TodoList
                    title="Costco"
                    themeClass="costco"
                    storageKey="todo-items-costco"
                />
                <TodoList
                    title="Indian Store"
                    themeClass="indian"
                    storageKey="todo-items-indian"
                />
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
