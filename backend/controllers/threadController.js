const Thread = require('../models/Thread');

exports.createThread = async (req, res) => {
    try {
        const { title, content, category, userId } = req.body;
        
        const newThread = new Thread({
            title,
            content,
            category,
            author: userId // In production, get this from req.user._id
        });

        await newThread.save();
        res.status(201).json(newThread);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error creating thread" });
    }
};

exports.getThreadsByCategory = async (req, res) => {
    try {
        const threads = await Thread.find({ category: req.params.category })
                                    .select('title author createdAt replies') 
                                    .populate('author', 'username') 
                                    .sort({ createdAt: -1 }); 
        
        res.status(200).json(threads);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error fetching threads" });
    }
};

exports.getThreadById = async (req, res) => {
    try {
        const thread = await Thread.findById(req.params.id)
                                   .populate('author', 'username') 
                                   .populate('replies.author', 'username'); 
        
        if (!thread) return res.status(404).json({ error: "Thread not found" });
        
        res.status(200).json(thread);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error fetching thread details" });
    }
};

exports.replyToThread = async (req, res) => {
    try {
        const { content, userId } = req.body; 
        
        const thread = await Thread.findById(req.params.id);
        if (!thread) return res.status(404).json({ error: "Thread not found" });

        thread.replies.push({ content: content, author: userId });
        await thread.save();

        res.status(201).json(thread);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error posting reply" });
    }
};