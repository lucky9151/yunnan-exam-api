import { Router } from 'express';

const router = Router();

// 获取考试记录
router.get('/', (req, res) => {
  res.json({ code: 0, data: [] });
});

// 提交考试
router.post('/submit', (req, res) => {
  res.json({ code: 0, message: '提交成功' });
});

// 获取考试结果
router.get('/:id/result', (req, res) => {
  res.json({ code: 0, data: null });
});

export default router;
