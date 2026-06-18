import { Router } from 'express';

const router = Router();

// 获取题目列表
router.get('/', (req, res) => {
  res.json({ code: 0, data: [], pagination: { total: 0, page: 1, pageSize: 20, totalPages: 0 } });
});

// 获取单个题目
router.get('/:id', (req, res) => {
  res.json({ code: 0, data: null });
});

// 创建题目
router.post('/', (req, res) => {
  res.json({ code: 0, message: '创建成功' });
});

// 更新题目
router.put('/:id', (req, res) => {
  res.json({ code: 0, message: '更新成功' });
});

// 删除题目
router.delete('/:id', (req, res) => {
  res.json({ code: 0, message: '删除成功' });
});

// 批量导入题目
router.post('/import', (req, res) => {
  res.json({ code: 0, message: '导入成功', data: { imported: 0 } });
});

// 下载导入模板
router.get('/import/template', (req, res) => {
  res.json({ code: 0, message: '模板下载' });
});

export default router;
