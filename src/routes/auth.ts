import { Router } from 'express';
import * as jwt from 'jsonwebtoken';
import { getDB } from '../utils/db.js';

const router = Router();

// 登录
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '请输入用户名和密码' });
    }

    const db = getDB();
    const user = (db.data.users || []).find(
      (u: any) => u.username === username || u.id === username
    );
    console.log('[LOGIN DEBUG] found user:', user ? user.username + ' role=' + user.role : 'NOT FOUND');

    if (!user) {
      return res.status(401).json({ code: 401, message: '用户不存在' });
    }

    // 密码验证（简单匹配，实际项目应使用 bcrypt）
    if (user.password !== password) {
      return res.status(401).json({ code: 401, message: '密码错误' });
    }

    // 生成JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        schoolId: user.schoolId,
      },
      process.env.JWT_SECRET || 'yunnan-exam-secret',
      { expiresIn: '24h' }
    );

    res.json({
      code: 200,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
          schoolId: user.schoolId,
          avatar: user.avatar,
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// 注册
router.post('/register', (req, res) => {
  try {
    const { username, password, name, role } = req.body;
    const db = getDB();

    // 检查用户名是否已存在
    const existing = (db.data.users || []).find((u: any) => u.username === username);
    if (existing) {
      return res.status(400).json({ code: 400, message: '用户名已存在' });
    }

    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      username,
      password,
      name: name || username,
      role: role || 'student',
      createdAt: new Date().toISOString(),
    };

    db.data.users.push(newUser);
    db.write();

    // 自动生成 token
    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role },
      process.env.JWT_SECRET || 'yunnan-exam-secret',
      { expiresIn: '24h' }
    );

    res.json({
      code: 200,
      data: {
        token,
        user: { id: newUser.id, username, name: newUser.name, role: newUser.role },
      },
      message: '注册成功',
    });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

// 刷新token
router.post('/refresh', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ code: 401, message: '未提供认证令牌' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'yunnan-exam-secret') as any;

    const newToken = jwt.sign(
      { userId: decoded.userId, username: decoded.username, role: decoded.role },
      process.env.JWT_SECRET || 'yunnan-exam-secret',
      { expiresIn: '24h' }
    );

    res.json({ code: 200, data: { token: newToken } });
  } catch (error) {
    res.status(401).json({ code: 401, message: '令牌无效或已过期' });
  }
});

export default router;
