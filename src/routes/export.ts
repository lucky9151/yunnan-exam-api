import { Router, Response } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { getDB } from '../utils/db';
import * as XLSX from 'xlsx';

const router = Router();

// 导出成绩数据
router.get('/grades', authMiddleware, roleMiddleware(['teacher', 'admin']), (req: any, res: Response) => {
  try {
    const db = getDB();
    const { startDate, endDate, subject, examType } = req.query;

    // 获取成绩数据
    let examResults = db.data.examResults || [];

    // 筛选条件
    if (startDate) {
      examResults = examResults.filter((r: any) => r.completedAt >= startDate);
    }
    if (endDate) {
      examResults = examResults.filter((r: any) => r.completedAt <= endDate);
    }
    if (subject) {
      examResults = examResults.filter((r: any) => r.subject === subject);
    }
    if (examType) {
      examResults = examResults.filter((r: any) => r.examType === examType);
    }

    // 获取关联的用户信息
    const users = db.data.users || [];
    const questions = db.data.questions || [];

    // 构建导出数据
    const exportData = examResults.map((result: any) => {
      const user = users.find((u: any) => u.id === result.userId);
      const questionCount = questions.filter((q: any) => q.subject === result.subject).length;

      return {
        '学生姓名': user?.name || '未知',
        '学号': user?.username || '未知',
        '科目': result.subject,
        '考试类型': result.examType === 'practice' ? '练习' : result.examType === 'mock' ? '模拟考试' : '正式考试',
        '试卷标题': result.paperTitle || '未知',
        '正确题数': result.correctCount || 0,
        '总题数': result.totalQuestions || questionCount || 0,
        '正确率': `${result.accuracy || 0}%`,
        '得分': result.score || 0,
        '用时(分钟)': Math.round((result.timeSpent || 0) / 60),
        '完成时间': result.completedAt || '',
      };
    });

    // 创建工作簿
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '成绩数据');

    // 设置列宽
    ws['!cols'] = [
      { wch: 12 }, // 学生姓名
      { wch: 15 }, // 学号
      { wch: 10 }, // 科目
      { wch: 12 }, // 考试类型
      { wch: 30 }, // 试卷标题
      { wch: 10 }, // 正确题数
      { wch: 10 }, // 总题数
      { wch: 10 }, // 正确率
      { wch: 10 }, // 得分
      { wch: 12 }, // 用时
      { wch: 20 }, // 完成时间
    ];

    // 生成Excel文件
    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // 设置响应头
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="成绩数据_${new Date().toISOString().split('T')[0]}.xlsx"`);
    res.send(excelBuffer);
  } catch (error) {
    console.error('导出成绩失败:', error);
    res.status(500).json({ code: 500, message: '导出失败' });
  }
});

// 导出学生信息
router.get('/students', authMiddleware, roleMiddleware(['teacher', 'admin']), (req: any, res: Response) => {
  try {
    const db = getDB();
    const { className, grade } = req.query;

    // 获取学生数据
    let students = (db.data.users || []).filter((u: any) => u.role === 'student');

    // 筛选条件
    if (className) {
      students = students.filter((s: any) => s.className === className);
    }
    if (grade) {
      students = students.filter((s: any) => s.grade === grade);
    }

    // 获取学生的考试记录用于统计
    const examResults = db.data.examResults || [];

    // 构建导出数据
    const exportData = students.map((student: any) => {
      const studentExams = examResults.filter((r: any) => r.userId === student.id);
      const avgAccuracy = studentExams.length > 0
        ? Math.round(studentExams.reduce((sum: number, r: any) => sum + (r.accuracy || 0), 0) / studentExams.length)
        : 0;

      return {
        '学号': student.username,
        '姓名': student.name,
        '性别': student.gender || '未设置',
        '年级': student.grade || '未设置',
        '班级': student.className || '未设置',
        '邮箱': student.email || '',
        '总考试次数': studentExams.length,
        '平均正确率': `${avgAccuracy}%`,
        '注册时间': student.createdAt || '',
        '最后登录': student.lastLogin || '',
      };
    });

    // 创建工作簿
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '学生信息');

    // 设置列宽
    ws['!cols'] = [
      { wch: 15 }, // 学号
      { wch: 12 }, // 姓名
      { wch: 8 },  // 性别
      { wch: 8 },  // 年级
      { wch: 12 }, // 班级
      { wch: 25 }, // 邮箱
      { wch: 12 }, // 总考试次数
      { wch: 12 }, // 平均正确率
      { wch: 20 }, // 注册时间
      { wch: 20 }, // 最后登录
    ];

    // 生成Excel文件
    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // 设置响应头
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="学生信息_${new Date().toISOString().split('T')[0]}.xlsx"`);
    res.send(excelBuffer);
  } catch (error) {
    console.error('导出学生信息失败:', error);
    res.status(500).json({ code: 500, message: '导出失败' });
  }
});

// 导出题目数据
router.get('/questions', authMiddleware, roleMiddleware(['teacher', 'admin']), (req: any, res: Response) => {
  try {
    const db = getDB();
    const { subject, type, difficulty } = req.query;

    // 获取题目数据
    let questions = db.data.questions || [];

    // 筛选条件
    if (subject) {
      questions = questions.filter((q: any) => q.subject === subject);
    }
    if (type) {
      questions = questions.filter((q: any) => q.type === type);
    }
    if (difficulty) {
      questions = questions.filter((q: any) => q.difficulty === difficulty);
    }

    // 构建导出数据
    const exportData = questions.map((q: any, index: number) => {
      return {
        '序号': index + 1,
        '科目': q.subject,
        '题型': q.type === 'single' ? '单选题' : q.type === 'multiple' ? '多选题' : q.type === 'judge' ? '判断题' : '填空题',
        '难度': q.difficulty === 'easy' ? '简单' : q.difficulty === 'medium' ? '中等' : '困难',
        '章节': q.chapter || '',
        '知识点': q.knowledgePoint || '',
        '题目内容': q.content,
        '选项A': q.options?.[0] || '',
        '选项B': q.options?.[1] || '',
        '选项C': q.options?.[2] || '',
        '选项D': q.options?.[3] || '',
        '正确答案': Array.isArray(q.answer) ? q.answer.join(',') : q.answer,
        '解析': q.explanation || '',
        '使用次数': q.usageCount || 0,
        '正确率': `${q.accuracy || 0}%`,
      };
    });

    // 创建工作簿
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '题目数据');

    // 设置列宽
    ws['!cols'] = [
      { wch: 8 },  // 序号
      { wch: 10 }, // 科目
      { wch: 10 }, // 题型
      { wch: 8 },  // 难度
      { wch: 15 }, // 章节
      { wch: 20 }, // 知识点
      { wch: 50 }, // 题目内容
      { wch: 30 }, // 选项A
      { wch: 30 }, // 选项B
      { wch: 30 }, // 选项C
      { wch: 30 }, // 选项D
      { wch: 15 }, // 正确答案
      { wch: 40 }, // 解析
      { wch: 10 }, // 使用次数
      { wch: 10 }, // 正确率
    ];

    // 生成Excel文件
    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // 设置响应头
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="题目数据_${new Date().toISOString().split('T')[0]}.xlsx"`);
    res.send(excelBuffer);
  } catch (error) {
    console.error('导出题目失败:', error);
    res.status(500).json({ code: 500, message: '导出失败' });
  }
});

export default router;
