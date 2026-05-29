const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');

// 1. Access or create a 1-on-1 chat
exports.accessChat = async (req, res) => {
  const { recipientMis } = req.body;

  if (!recipientMis) return res.status(400).json({ message: "Recipient MIS is required" });

  try {
    const targetUser = await User.findOne({ mis: recipientMis });
    if (!targetUser) return res.status(404).json({ message: "User not found" });

    // Find if a 1-on-1 chat already exists between these two users
    let isChat = await Chat.find({
      isGroupChat: false,
      $and: [
        { users: { $elemMatch: { $eq: req.user._id } } },
        { users: { $elemMatch: { $eq: targetUser._id } } }
      ]
    }).populate("users", "name mis profilePic").populate("latestMessage");

    isChat = await User.populate(isChat, {
      path: "latestMessage.sender",
      select: "name mis profilePic"
    });

    if (isChat.length > 0) {
      res.status(200).send(isChat[0]);
    } else {
      // Create new chat container
      const chatData = {
        chatName: "sender",
        isGroupChat: false,
        users: [req.user._id, targetUser._id]
      };
      const createdChat = await Chat.create(chatData);
      const fullChat = await Chat.findOne({ _id: createdChat._id }).populate("users", "name mis profilePic");
      res.status(201).json(fullChat);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Fetch all chats a user belongs to
exports.fetchChats = async (req, res) => {
  try {
    let chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate("users", "name mis profilePic branch")
      .populate("groupAdmin", "name mis")
      .populate("latestMessage")
      .sort({ updatedAt: -1 });

    chats = await User.populate(chats, {
      path: "latestMessage.sender",
      select: "name mis profilePic"
    });
    res.status(200).send(chats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Create a Group Chat
exports.createGroupChat = async (req, res) => {
  const { userMisList, chatName } = req.body; // Expecting array of MIS strings and a group name

  if (!userMisList || !chatName) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  try {
    const users = await User.find({ mis: { $in: userMisList } });
    if (users.length < 1) return res.status(400).json({ message: "More than 1 user required to form group" });

    // Include the creator
    users.push(req.user);

    const groupChat = await Chat.create({
      chatName: chatName,
      users: users,
      isGroupChat: true,
      groupAdmin: req.user._id
    });

    const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
      .populate("users", "name mis profilePic branch")
      .populate("groupAdmin", "name mis");

    res.status(201).json(fullGroupChat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. Send a Message
exports.sendMessage = async (req, res) => {
  const { content, attachmentUrl } = req.body;
  const { chatId } = req.params;

  if (!content && !attachmentUrl) {
    return res.status(400).json({ message: "Cannot send an empty message" });
  }

  try {
    let newMessage = await Message.create({
      sender: req.user._id,
      content: content,
      attachmentUrl: attachmentUrl,
      chat: chatId
    });

    newMessage = await newMessage.populate("sender", "name mis profilePic");
    newMessage = await newMessage.populate("chat");
    newMessage = await User.populate(newMessage, {
      path: "chat.users",
      select: "name mis profilePic"
    });

    // Update parent container with newest message reference
    await Chat.findByIdAndUpdate(chatId, { latestMessage: newMessage });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 5. Fetch all messages within a specific chat
exports.fetchMessages = async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name mis profilePic branch")
      .populate("chat");
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};