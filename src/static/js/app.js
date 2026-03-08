function App() {
    const { Container, Row, Col } = ReactBootstrap;
    return (
        <Container fluid style={{ padding: '0 2rem' }}>
            <Row>
                <Col md={4} className="mb-4">
                    <TodoListCard title="To - Do" category="To-Do" />
                </Col>
                <Col md={4} className="mb-4">
                    <TodoListCard title="Costco" category="Costco" />
                </Col>
                <Col md={4} className="mb-4">
                    <TodoListCard title="Indian Store" category="Indian Store" />
                </Col>
            </Row>
        </Container>
    );
}

function TodoListCard({ title, category }) {
    const [items, setItems] = React.useState(null);

    React.useEffect(() => {
        fetch('/items')
            .then(r => r.json())
            .then(data => {
                const filtered = data.filter(item => (item.category || 'To-Do') === category);
                setItems(filtered);
            });
    }, [category]);

    const onNewItem = React.useCallback(
        newItem => {
            setItems([...items, newItem]);
        },
        [items],
    );

    const onItemUpdate = React.useCallback(
        item => {
            const index = items.findIndex(i => i.id === item.id);
            setItems([
                ...items.slice(0, index),
                item,
                ...items.slice(index + 1),
            ]);
        },
        [items],
    );

    const onItemRemoval = React.useCallback(
        item => {
            const index = items.findIndex(i => i.id === item.id);
            setItems([...items.slice(0, index), ...items.slice(index + 1)]);
        },
        [items],
    );

    if (items === null) return 'Loading...';

    // To add the specific color class based on category
    let themeClass = 'theme-todo';
    if (category === 'Costco') themeClass = 'theme-costco';
    if (category === 'Indian Store') themeClass = 'theme-indian';

    return (
        <div className={`todo-card ${themeClass}`}>
            <h2 className="list-title text-center mb-4">{title}</h2>
            <AddItemForm onNewItem={onNewItem} category={category} />
            {items.length === 0 && (
                <p className="text-center">Empty list. Start adding right away!!!!!</p>
            )}
            {items.map(item => (
                <ItemDisplay
                    item={item}
                    key={item.id}
                    onItemUpdate={onItemUpdate}
                    onItemRemoval={onItemRemoval}
                />
            ))}
        </div>
    );
}

function AddItemForm({ onNewItem, category }) {
    const { Form, InputGroup, Button } = ReactBootstrap;

    const [newItem, setNewItem] = React.useState('');
    const [dueDate, setDueDate] = React.useState('');
    const [submitting, setSubmitting] = React.useState(false);

    const submitNewItem = e => {
        e.preventDefault();
        setSubmitting(true);
        fetch('/items', {
            method: 'POST',
            body: JSON.stringify({ name: newItem, due_date: dueDate || null, category: category }),
            headers: { 'Content-Type': 'application/json' },
        })
            .then(r => r.json())
            .then(item => {
                onNewItem(item);
                setSubmitting(false);
                setNewItem('');
                setDueDate('');
            });
    };

    return (
        <Form onSubmit={submitNewItem}>
            <InputGroup className="mb-2">
                <Form.Control
                    value={newItem}
                    onChange={e => setNewItem(e.target.value)}
                    type="text"
                    placeholder="New Item"
                    aria-describedby="basic-addon1"
                />
                <InputGroup.Append>
                    <Button
                        type="submit"
                        variant="success"
                        disabled={!newItem.length}
                        className={submitting ? 'disabled' : ''}
                    >
                        {submitting ? 'Adding...' : 'Add Item'}
                    </Button>
                </InputGroup.Append>
            </InputGroup>
            <InputGroup className="mb-3">
                <InputGroup.Prepend>
                    <InputGroup.Text>
                        <i className="far fa-calendar-alt" />
                        &nbsp;Due Date
                    </InputGroup.Text>
                </InputGroup.Prepend>
                <Form.Control
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    type="date"
                    aria-label="Due date"
                />
            </InputGroup>
        </Form>
    );
}

function ItemDisplay({ item, onItemUpdate, onItemRemoval }) {
    const { Container, Row, Col, Button } = ReactBootstrap;

    const toggleCompletion = () => {
        fetch(`/items/${item.id}`, {
            method: 'PUT',
            body: JSON.stringify({
                name: item.name,
                completed: !item.completed,
                due_date: item.due_date || null,
                category: item.category || 'To-Do',
            }),
            headers: { 'Content-Type': 'application/json' },
        })
            .then(r => r.json())
            .then(onItemUpdate);
    };

    const removeItem = () => {
        fetch(`/items/${item.id}`, { method: 'DELETE' }).then(() =>
            onItemRemoval(item),
        );
    };

    // Format date nicely: "Mar 1, 2026"
    const formatDate = dateStr => {
        if (!dateStr) return null;
        const [year, month, day] = dateStr.split('-');
        const d = new Date(Number(year), Number(month) - 1, Number(day));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <Container fluid className={`item ${item.completed && 'completed'}`}>
            <Row>
                <Col xs={1} className="text-center">
                    <Button
                        className="toggles"
                        size="sm"
                        variant="link"
                        onClick={toggleCompletion}
                        aria-label={
                            item.completed
                                ? 'Mark item as incomplete'
                                : 'Mark item as complete'
                        }
                    >
                        <i
                            className={`far ${item.completed ? 'fa-check-square' : 'fa-square'
                                }`}
                        />
                    </Button>
                </Col>
                <Col xs={10} className="name">
                    <div>{item.name}</div>
                    {item.due_date && (
                        <small className="due-date-label">
                            <i className="far fa-calendar-alt" />
                            {' '}Due: {formatDate(item.due_date)}
                        </small>
                    )}
                </Col>
                <Col xs={1} className="text-center remove">
                    <Button
                        size="sm"
                        variant="link"
                        onClick={removeItem}
                        aria-label="Remove Item"
                    >
                        <i className="fa fa-trash text-danger" />
                    </Button>
                </Col>
            </Row>
        </Container>
    );
}

ReactDOM.render(<App />, document.getElementById('root'));
