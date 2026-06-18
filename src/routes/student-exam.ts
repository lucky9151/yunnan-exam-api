import express from 'express';
import { getDB } from '../utils/db.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

/**
 * 获取学生可参加的试卷列表
 */
router.get('/available', authMiddleware, roleMiddleware(['student']), (req, res) => {
  try {
    const db = getDB();
    const userId = (req as any).user.userId;

    // 获取已发布的试卷
    const papers = db.data.papers.filter((p: any) => p.status === 'published');

    // 获取学生已参加的考试
    const myExams = db.data.examResults.filter((r: any) => r.userId === userId);

    const result = papers.map((paper: any) => {
      const myExam = myExams.find((e: any) => e.paperId === paper.id);
      return {
        id: paper.id,
        title: paper.title,
        subject: paper.subject,
        totalQuestions: paper.totalQuestions,
        totalScore: paper.totalScore,
        duration: paper.duration,
        createdAt: paper.createdAt,
        hasTaken: !!myExam,
        myScore: myExam ? myExam.score : null,
        myAccuracy: myExam ? myExam.accuracy : null,
      };
    });

    res.json({ code: 200, data: result });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

/**
 * 开始考试 - 获取试卷详情和题目
 */
router.get('/:id/start', authMiddleware, roleMiddleware(['student']), (req, res) => {
  try {
    const db = getDB();
    const paperId = req.params.id;
    const userId = (req as any).user.userId;

    const paper = db.data.papers.find((p: any) => p.id === paperId);
    if (!paper) {
      return res.status(404).json({ code: 404, message: '试卷不存在' });
    }

    if (paper.status !== 'published') {
      return res.status(403).json({ code: 403, message: '试卷未发布' });
    }

    // 检查是否已参加过
    const existingExam = db.data.examResults.find(
      (r: any) => r.userId === userId && r.paperId === paperId
    );

    // 获取题目详情
    const questions = paper.questions.map((qId: string) => {
      return db.data.questions.find((q: any) => q.id === qId);
    }).filter(Boolean);

    // 不返回正确答案
    const safeQuestions = questions.map((q: any) => ({
      id: q.id,
      type: q.type,
      subject: q.subject,
      chapter: q.chapter,
      knowledgePoint: q.knowledgePoint,
      difficulty: q.difficulty,
      content: q.content,
      options: q.options,
      score: q.score,
      // 不返回 answer 和 explanation
    }));

    res.json({
      code: 200,
      data: {
        paper: {
          id: paper.id,
          title: paper.title,
          subject: paper.subject,
          duration: paper.duration,
          totalQuestions: paper.totalQuestions,
          totalScore: paper.totalScore,
        },
        questions: safeQuestions,
        hasTaken: !!existingExam,
        existingResult: existingExam ? {
          score: existingExam.score,
          accuracy: existingExam.accuracy,
          completedAt: existingExam.completedAt,
        } : null,
      },
    });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

/**
 * 提交考试答案
 */
router.post('/:id/submit', authMiddleware, roleMiddleware(['student']), (req, res) => {
  try {
    const db = getDB();
    const paperId = req.params.id;
    const userId = (req as any).user.userId;
    const { answers, startTime } = req.body;

    const paper = db.data.papers.find((p: any) => p.id === paperId);
    if (!paper) {
      return res.status(404).json({ code: 404, message: '试卷不存在' });
    }

    // 检查是否已提交过
    const existingExam = db.data.examResults.find(
      (r: any) => r.userId === userId && r.paperId === paperId
    );

    if (existingExam) {
      return res.status(400).json({ code: 400, message: '已提交过此试卷' });
    }

    // 获取题目详情
    const questions = paper.questions.map((qId: string) => {
      return db.data.questions.find((q: any) => q.id === qId);
    }).filter(Boolean);

    // 自动评分
    let correctCount = 0;
    let totalScore = 0;
    const detailedResults = questions.map((q: any) => {
      const userAnswer = answers[q.id];
      const isCorrect = checkAnswer(q, userAnswer);
      if (isCorrect) {
        correctCount++;
        totalScore += q.score || 1;
      }
      return {
        questionId: q.id,
        userAnswer,
        correctAnswer: q.answer,
        isCorrect,
        score: isCorrect ? (q.score || 1) : 0,
      };
    });

    const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const endTime = Date.now();
    const duration = startTime ? Math.round((endTime - new Date(startTime).getTime()) / 1000 / 60) : 0;

    // 保存考试结果
    const examResult = {
      id: `exam_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      paperId,
      examType: 'paper',
      subject: paper.subject,
      paperTitle: paper.title,
      totalQuestions: questions.length,
      correctCount,
      accuracy,
      score: totalScore,
      totalScore: paper.totalScore,
      answers,
      detailedResults,
      startTime: startTime || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      duration,
    };

    db.data.examResults.push(examResult);
    db.write();

    res.json({
      code: 200,
      data: {
        resultId: examResult.id,
        correctCount,
        totalQuestions: questions.length,
        accuracy,
        score: totalScore,
        totalScore: paper.totalScore,
        detailedResults,
      },
    });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

/**
 * 查看考试成绩
 */
router.get('/:id/result', authMiddleware, (req, res) => {
  try {
    const db = getDB();
    const paperId = req.params.id;
    const userId = (req as any).user.userId;

    const examResult = db.data.examResults.find(
      (r: any) => r.userId === userId && r.paperId === paperId
    );

    if (!examResult) {
      return res.status(404).json({ code: 404, message: '未找到考试记录' });
    }

    // 获取题目详情（包含正确答案和解析）
    const paper = db.data.papers.find((p: any) => p.id === paperId);
    const questions = paper ? paper.questions.map((qId: string) => {
      return db.data.questions.find((q: any) => q.id === qId);
    }).filter(Boolean) : [];

    res.json({
      code: 200,
      data: {
        result: examResult,
        questions,
      },
    });
  } catch (err: any) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

/**
 * 检查答案是否正确
 */
function checkAnswer(question: any, userAnswer: any): boolean {
  if (!userAnswer && userAnswer !== 0) return false;

  switch (question.type) {
    case 'single_choice':
      return userAnswer === question.answer;
    case 'multi_choice':
      if (!Array.isArray(userAnswer) || !Array.isArray(question.answer)) return false;
      return (
        userAnswer.length === question.answer.length &&
        userAnswer.every((a: any) => question.answer.includes(a))
      );
    case 'true_false':
      return userAnswer === question.answer;
    case 'fill_blank':
      if (Array.isArray(question.answer)) {
        return (
          Array.isArray(userAnswer) &&
          userAnswer.length === question.answer.length &&
          userAnswer.every((a: any, i: number) =>
            a.toLowerCase().trim() === question.answer[i].toLowerCase().trim()
          )
        );
      }
      return (
        typeof userAnswer === 'string' &&
        userAnswer.toLowerCase().trim() === question.answer.toLowerCase().trim()
      );
    default:
      return false;
  }
}

export default router;
