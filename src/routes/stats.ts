import { Router } from 'express';
import { getDB } from '../utils/db';

const router = Router();

// 获取考试结果列表（带分页）
router.get('/exam-results', (req: any, res) => {
  const db = getDB();
  let examResults = db.data.examResults || [];
  const users = db.data.users || [];

  // 筛选科目
  if (req.query.subject) {
    examResults = examResults.filter((r: any) => r.subject === req.query.subject);
  }

  // 搜索
  if (req.query.keyword) {
    const keyword = String(req.query.keyword).toLowerCase();
    const matchingUsers = users.filter((u: any) =>
      (u.name || u.username || '').toLowerCase().includes(keyword)
    );
    const matchingIds = new Set(matchingUsers.map((u: any) => u.id));
    examResults = examResults.filter((r: any) => matchingIds.has(r.userId));
  }

  // 分页
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 10;
  const start = (page - 1) * pageSize;
  const paged = examResults.slice(start, start + pageSize);

  // 关联用户信息
  const results = paged.map((r: any) => {
    const user = users.find((u: any) => u.id === r.userId);
    return {
      ...r,
      realName: user?.name || user?.real_name || '',
      username: user?.username || '',
    };
  });

  res.json({
    code: 200,
    data: {
      list: results,
      total: examResults.length,
      page,
      pageSize,
      totalPages: Math.ceil(examResults.length / pageSize),
    },
  });
});

// 成绩分析
router.get('/grade-analysis', (req: any, res) => {
  const db = getDB();
  let examResults = [...(db.data.examResults || [])];
  const users = db.data.users || [];

  // 筛选科目
  if (req.query.subject) {
    examResults = examResults.filter((r: any) => r.subject === req.query.subject);
  }

  if (examResults.length === 0) {
    return res.json({ code: 0, data: null });
  }

  // 计算总分、平均分、及格率
  const scores = examResults.map((r: any) => r.score || 0);
  const totals = examResults.map((r: any) => r.totalScore || 100); // 默认满分100
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const passCount = examResults.filter((r: any) => {
    const rate = (r.score || 0) / (r.totalScore || 100);
    return rate >= 0.6;
  }).length;
  const passRate = Math.round((passCount / examResults.length) * 100);

  // 分数段分布 (假设满分150或100)
  const maxScore = Math.max(...totals, 150);
  const ranges = [
    { range: '0-59', min: 0, max: 59 },
    { range: '60-69', min: 60, max: 69 },
    { range: '70-79', min: 70, max: 79 },
    { range: '80-89', min: 80, max: 89 },
    { range: '90-99', min: 90, max: 99 },
    { range: '100+', min: 100, max: Infinity },
  ];
  const scoreDistribution = ranges.map(r => ({
    range: r.range,
    count: examResults.filter((er: any) => (er.score || 0) >= r.min && (er.score || 0) <= r.max).length,
  }));

  // 按科目分组统计
  const subjectMap = new Map<string, any[]>();
  examResults.forEach((r: any) => {
    const sub = r.subject || 'unknown';
    if (!subjectMap.has(sub)) subjectMap.set(sub, []);
    subjectMap.get(sub)!.push(r);
  });
  const subjectBreakdown = Array.from(subjectMap.entries()).map(([subject, records]) => {
    const subScores = records.map((r: any) => r.score || 0);
    const subTotals = records.map((r: any) => r.totalScore || 100);
    const subAvgScore = Math.round(subScores.reduce((a, b) => a + b, 0) / subScores.length);
    const subPassCount = records.filter((r: any) => (r.score || 0) / (r.totalScore || 100) >= 0.6).length;
    return {
      subject,
      count: records.length,
      avgScore: subAvgScore,
      passRate: Math.round((subPassCount / records.length) * 100),
    };
  });

  res.json({
    code: 200,
    data: {
      total: examResults.length,
      avgScore,
      passRate,
      scoreDistribution,
      subjectBreakdown,
    },
  });
});

export default router;
