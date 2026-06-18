import { Router } from 'express';
import { getDB } from '../utils/db';

const router = Router();

// 获取消息列表
router.get('/', (req: any, res) => {
  const db = getDB();
  const messages = db.data.messages || [];
  
  res.json({ code: 0, data: messages });
});

// 获取未读消息数量
router.get('/unread-count', (req: any, res) => {
  const db = getDB();
  const messages = db.data.messages || [];
  const userId = req.user?.id;
  
  const unreadCount = messages.filter((m: any) => {
    if (m.targetRole !== req.user?.role && m.targetRole !== 'all') return false;
    const read = (db.data.message_reads || []).find((r: any) => r.messageId === m.id && r.userId === userId);
    return !read;
  }).length;
  
  res.json({ code: 0, data: { count: unreadCount } });
});

// 发送消息
router.post('/', (req: any, res) => {
  const db = getDB();
  const newMessage = {
    id: Date.now().toString(),
    ...req.body,
    senderId: req.user?.id,
    senderName: req.user?.name,
    createdAt: new Date().toISOString()
  };
  
  db.data.messages.push(newMessage);
  db.write();
  
  res.json({ code: 0, message: '发送成功', data: newMessage });
});

// 标记已读
router.put('/:id/read', (req: any, res) => {
  const db = getDB();
  const readRecord = {
    id: Date.now().toString(),
    messageId: req.params.id,
    userId: req.user?.id,
    readAt: new Date().toISOString()
  };
  
  if (!db.data.message_reads) db.data.message_reads = [];
  db.data.message_reads.push(readRecord);
  db.write();
  
  res.json({ code: 0, message: '标记成功' });
});

// 删除消息
router.delete('/:id', (req: any, res) => {
  const db = getDB();
  const index = (db.data.messages || []).findIndex((m: any) => m.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '消息不存在' });
  }
  
  db.data.messages.splice(index, 1);
  db.write();
  
  res.json({ code: 0, message: '删除成功' });
});

export default router;
