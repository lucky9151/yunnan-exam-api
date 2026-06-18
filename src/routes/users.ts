import { Router } from 'express';
import { getDB } from '../utils/db';

const router = Router();

// 获取用户列表
router.get('/', (req, res) => {
  const db = getDB();
  const users = (db.data.users || []).filter((u: any) => u.role !== 'admin');
  
  res.json({
    code: 0,
    data: users,
    pagination: {
      total: users.length,
      page: 1,
      pageSize: 100,
      totalPages: 1
    }
  });
});

// 获取单个用户
router.get('/:id', (req, res) => {
  const db = getDB();
  const user = (db.data.users || []).find((u: any) => u.id === req.params.id);
  
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  res.json({ code: 0, data: user });
});

// 创建用户
router.post('/', (req, res) => {
  const db = getDB();
  const newUser = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  
  db.data.users.push(newUser);
  db.write();
  
  res.json({ code: 0, message: '创建成功', data: newUser });
});

// 更新用户
router.put('/:id', (req, res) => {
  const db = getDB();
  const index = (db.data.users || []).findIndex((u: any) => u.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  db.data.users[index] = { ...db.data.users[index], ...req.body };
  db.write();
  
  res.json({ code: 0, message: '更新成功' });
});

// 删除用户
router.delete('/:id', (req, res) => {
  const db = getDB();
  const index = (db.data.users || []).findIndex((u: any) => u.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  db.data.users.splice(index, 1);
  db.write();
  
  res.json({ code: 0, message: '删除成功' });
});

export default router;
