// 添加测试试卷到数据库
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// 检查是否有题目
if (!db.questions || db.questions.length === 0) {
  console.log('数据库中没有题目，先添加一些测试题目...');
  db.questions = [
    {
      id: 'q_test_001',
      type: 'single_choice',
      subject: 'info-tech',
      chapter: '第一章',
      knowledgePoint: '信息技术基础',
      difficulty: 'easy',
      content: '下列哪个不是计算机的输入设备？',
      options: ['A. 键盘', 'B. 鼠标', 'C. 打印机', 'D. 扫描仪'],
      answer: 'C',
      score: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'q_test_002',
      type: 'single_choice',
      subject: 'info-tech',
      chapter: '第一章',
      knowledgePoint: '信息技术基础',
      difficulty: 'medium',
      content: '计算机中CPU是指什么？',
      options: ['A. 中央处理器', 'B. 内存', 'C. 硬盘', 'D. 显卡'],
      answer: 'A',
      score: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'q_test_003',
      type: 'true_false',
      subject: 'info-tech',
      chapter: '第二章',
      knowledgePoint: '操作系统',
      difficulty: 'easy',
      content: 'Windows是一个开源的操作系统',
      answer: '错误',
      score: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'q_test_004',
      type: 'multi_choice',
      subject: 'info-tech',
      chapter: '第三章',
      knowledgePoint: '办公软件',
      difficulty: 'medium',
      content: '下列哪些是Microsoft Office的组件？（多选）',
      options: ['A. Word', 'B. Excel', 'C. Photoshop', 'D. PowerPoint'],
      answer: ['A', 'B', 'D'],
      score: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'q_test_005',
      type: 'fill_blank',
      subject: 'info-tech',
      chapter: '第四章',
      knowledgePoint: '网络基础',
      difficulty: 'easy',
      content: 'HTTP协议默认使用的端口号是____',
      answer: '80',
      score: 2,
      createdAt: new Date().toISOString(),
    },
  ];
  console.log(`添加了 ${db.questions.length} 个测试题目`);
}

// 创建测试试卷
const testPaper = {
  id: 'paper_test_001',
  title: '信息技术基础测试卷',
  subject: 'info-tech',
  examType: 'mock',
  totalQuestions: 5,
  totalScore: 10,
  duration: 30,
  difficulty: 'medium',
  status: 'published', // 已发布
  questions: db.questions.slice(0, 5).map(q => q.id),
  questionConfig: [
    { type: 'single_choice', count: 2, scorePerQuestion: 2 },
    { type: 'true_false', count: 1, scorePerQuestion: 1 },
    { type: 'multi_choice', count: 1, scorePerQuestion: 3 },
    { type: 'fill_blank', count: 1, scorePerQuestion: 2 },
  ],
  createdBy: 'teacher-001',
  createdAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
};

// 检查是否已有试卷
if (!db.papers) {
  db.papers = [];
}

const existingIndex = db.papers.findIndex(p => p.id === testPaper.id);
if (existingIndex >= 0) {
  db.papers[existingIndex] = testPaper;
  console.log('更新了测试试卷');
} else {
  db.papers.push(testPaper);
  console.log('添加了测试试卷');
}

// 保存数据库
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
console.log('✅ 数据库更新成功！');
console.log(`试卷ID: ${testPaper.id}`);
console.log(`试卷标题: ${testPaper.title}`);
console.log(`题目数量: ${testPaper.totalQuestions}`);
console.log(`总分: ${testPaper.totalScore}`);
console.log(`状态: ${testPaper.status}`);
