const db = require('../persistence');
const { v4: uuid } = require('uuid');

module.exports = async (req, res) => {
    const item = {
        id: uuid(),
        name: req.body.name,
        completed: false,
        due_date: req.body.due_date || null,
        category: req.body.category || 'To-Do',
    };

    try {
        await db.storeItem(item);
        res.send(item);
    } catch (err) {
        console.error(err);
        res.status(500).send({ error: 'Failed to add item' });
    }
};
