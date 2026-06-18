import { Router, Request, Response } from 'express';
import { getDB } from '../utils/db';

const router = Router();

// 题型名称映射（前端 → 数据库）
const TYPE_MAP: Record<string, string> = {
  'single': 'single_choice',
  'multiple': 'multi_choice',
  'judge': 'true_false',
  'fill': 'fill_blank',
};

// 智能组卷 - 根据规则自动生成试卷
router.post('/generate', (req: any, res) => {
  try {
    const db = getDB();
    const questions = db.data.questions || [];

    const {
      subject,          // 科目
      title,            // 试卷标题
      knowledgePoints,   // 知识点数组
      difficultyRatio,  // 难度比例 { easy: 0.3, medium: 0.5, hard: 0.2 }
      questionTypes,    // 题型配置 [{ type: 'single', count: 10, score: 3 }]
      totalScore,       // 总分
      timeLimit,        // 考试时长（分钟）
    } = req.body;

    // 验证必填参数
    if (!subject || !title || !questionTypes || questionTypes.length === 0) {
      return res.status(400).json({ code: 400, message: '缺少必填参数' });
    }

    // 根据条件筛选题目
    let candidateQuestions = questions.filter((q: any) => {
      // 科目匹配
      if (q.subject !== subject) return false;

      // 知识点匹配（如果指定了知识点）
      if (knowledgePoints && knowledgePoints.length > 0) {
        if (!knowledgePoints.includes(q.knowledgePoint)) return false;
      }

      return true;
    });

    if (candidateQuestions.length === 0) {
      return res.status(400).json({ code: 400, message: '题库中没有符合条件的题目' });
    }

    // 按题型和难度抽取题目
    const selectedQuestions: any[] = [];
    let currentScore = 0;

    for (const qt of questionTypes) {
      const { type, count, score } = qt;

      // 映射题型名称
      const mappedType = TYPE_MAP[type] || type;

      // 按难度比例计算各类难度题目数量
      const easyCount = Math.round(count * (difficultyRatio?.easy || 0.3));
      const mediumCount = Math.round(count * (difficultyRatio?.medium || 0.5));
      const hardCount = Math.max(0, count - easyCount - mediumCount);

      // 从候选题目中筛选当前题型（使用映射后的类型名）
      let typeQuestions = candidateQuestions.filter((q: any) => q.type === mappedType);

      // 分别抽取不同难度的题目
      const selected = [
        ...getRandomQuestions(typeQuestions.filter((q: any) => q.difficulty === 'easy'), easyCount),
        ...getRandomQuestions(typeQuestions.filter((q: any) => q.difficulty === 'medium'), mediumCount),
        ...getRandomQuestions(typeQuestions.filter((q: any) => q.difficulty === 'hard'), hardCount),
      ];

      // 如果按难度分不够，用剩余的同类题目补齐
      if (selected.length < count) {
        const usedIds = new Set(selected.map(q => q.id));
        const remaining = typeQuestions.filter(q => !usedIds.has(q.id));
        selected.push(...getRandomQuestions(remaining, count - selected.length));
      }

      // 添加分数信息
      selected.forEach((q: any) => {
        selectedQuestions.push({
          questionId: q.id,
          score: score,
          order: selectedQuestions.length + 1,
        });
        currentScore += score;
      });
    }

    if (selectedQuestions.length === 0) {
      return res.status(400).json({ code: 400, message: '无法生成试卷，题目数量不足' });
    }

    // 创建试卷
    const paper = {
      id: `paper_${Date.now()}`,
      title,
      subject,
      totalScore: totalScore || currentScore,
      timeLimit: timeLimit || 120,
      questionCount: selectedQuestions.length,
      questions: selectedQuestions,
      createdBy: req.user?.id || 'unknown',
      createdAt: new Date().toISOString(),
      status: 'draft', // draft | published | archived
    };

    // 保存到数据库
    if (!db.data.papers) db.data.papers = [];
    db.data.papers.push(paper);
    db.write();

    // 返回生成的试卷详情
    const paperDetail = {
      ...paper,
      questionDetails: selectedQuestions.map((sq: any) => {
        const q = questions.find((q: any) => q.id === sq.questionId);
        return {
          ...q,
          score: sq.score,
          order: sq.order,
        };
      }),
    };

    res.json({ code: 200, message: '组卷成功', data: paperDetail });
  } catch (error: any) {
    console.error('智能组卷失败:', error);
    res.status(500).json({ code: 500, message: error.message || '组卷失败' });
  }
});

// 获取试卷列表
router.get('/', (req: any, res) => {
  const db = getDB();
  const papers = db.data.papers || [];
  
  const { subject, status } = req.query;
  let filtered = papers;

  if (subject) {
    filtered = filtered.filter((p: any) => p.subject === subject);
  }
  if (status) {
    filtered = filtered.filter((p: any) => p.status === status);
  }

  res.json({ code: 200, data: filtered });
});

// 获取试卷详情
router.get('/:id', (req, res) => {
  const db = getDB();
  const papers = db.data.papers || [];
  const questions = db.data.questions || [];
  
  const paper = papers.find((p: any) => p.id === req.params.id);
  if (!paper) {
    return res.status(404).json({ code: 404, message: '试卷不存在' });
  }

  // 填充题目详情
  const detail = {
    ...paper,
    questionDetails: (paper.questions || []).map((sq: any) => {
      const q = questions.find((q: any) => q.id === sq.questionId);
      return {
        ...q,
        score: sq.score,
        order: sq.order,
      };
    }),
  };

  res.json({ code: 200, data: detail });
});

// 发布试卷
router.put('/:id/publish', (req, res) => {
  const db = getDB();
  const papers = db.data.papers || [];
  
  const index = papers.findIndex((p: any) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '试卷不存在' });
  }

  papers[index].status = 'published';
  papers[index].publishedAt = new Date().toISOString();
  db.write();

  res.json({ code: 200, message: '发布成功', data: papers[index] });
});

// 删除试卷
router.delete('/:id', (req, res) => {
  const db = getDB();
  const papers = db.data.papers || [];
  
  const index = papers.findIndex((p: any) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '试卷不存在' });
  }

  papers.splice(index, 1);
  db.write();

  res.json({ code: 200, message: '删除成功' });
});

// 辅助函数：随机抽取题目
function getRandomQuestions(questions: any[], count: number): any[] {
  if (count <= 0) return [];
  if (questions.length <= count) return questions;
  
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default router;
