const db = require('../persistence');

module.exports = async (req, res) => {
    try {
        await db.updateItem(req.params.id, {
            name: req.body.name,
            completed: req.body.completed,
            due_date: req.body.due_date || null,
            category: req.body.category || 'To-Do',
        });
        const item = await db.getItem(req.params.id);
        res.send(item);
    } catch (err) {
        console.error(err);
        res.status(500).send({ error: 'Failed to update item' });
    }
};
