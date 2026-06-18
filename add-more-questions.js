// 批量添加测试题目到题库
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

const now = new Date().toISOString();

let idCounter = db.questions.length + 1;

function addQuestion(type, subject, chapter, kp, diff, content, options, answer) {
  const question = {
    id: 'q_' + String(idCounter++).padStart(4, '0'),
    type: type,
    subject: subject,
    chapter: chapter,
    knowledgePoint: kp,
    difficulty: diff,
    content: content,
    options: options || undefined,
    answer: answer,
    score: type === 'multi_choice' ? 3 : type === 'fill_blank' ? 2 : 2,
    createdAt: now
  };
  if (!db.questions.some(function(e) { return e.content === content; })) {
    db.questions.push(question);
  }
}

// ========== 信息技术 - 单选题 easy (5题) ==========
addQuestion('single_choice', 'info-tech', '第一章', '信息技术基础', 'easy',
  '下列哪个不是计算机的输入设备？', ['A. 键盘', 'B. 鼠标', 'C. 打印机', 'D. 扫描仪'], 'C');
addQuestion('single_choice', 'info-tech', '第一章', '信息技术基础', 'easy',
  '1KB等于多少字节？', ['1000', '1024', '512', '2048'], 'B');
addQuestion('single_choice', 'info-tech', '第二章', '办公软件应用', 'easy',
  'Windows系统中，复制文件的快捷键是？', ['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+A'], 'A');
addQuestion('single_choice', 'info-tech', '第一章', '信息技术基础', 'easy',
  '计算机中CPU的全称是？', ['中央处理器', '内存', '硬盘', '显卡'], 'A');
addQuestion('single_choice', 'info-tech', '第二章', '办公软件应用', 'easy',
  '以下哪个不是操作系统软件？', ['Windows', 'Linux', 'Word', 'macOS'], 'C');

// ========== 信息技术 - 单选题 medium (8题) ==========
addQuestion('single_choice', 'info-tech', '第二章', '办公软件应用', 'medium',
  '在Excel中，求和函数是？', ['SUM', 'AVG', 'COUNT', 'MAX'], 'A');
addQuestion('single_choice', 'info-tech', '第三章', '网络技术基础', 'medium',
  'IPv4地址由多少位二进制数组成？', ['16位', '32位', '64位', '128位'], 'B');
addQuestion('single_choice', 'info-tech', '第一章', '信息技术基础', 'medium',
  '以下哪种文件格式属于图像文件？', ['.mp3', '.docx', '.jpg', '.exe'], 'C');
addQuestion('single_choice', 'info-tech', '第二章', '办公软件应用', 'medium',
  '在PowerPoint中，插入图片应使用哪个选项卡？', ['开始', '插入', '设计', '动画'], 'B');
addQuestion('single_choice', 'info-tech', '第三章', '程序设计基础', 'medium',
  '算法的特征不包括以下哪项？', ['有穷性', '确定性', '可行性', '可变性'], 'D');
addQuestion('single_choice', 'info-tech', '第三章', '程序设计基础', 'medium',
  '二进制数1010转换为十进制是多少？', ['8', '10', '12', '14'], 'B');
addQuestion('single_choice', 'info-tech', '第三章', '网络技术基础', 'medium',
  '计算机网络按覆盖范围分类，局域网的英文缩写是？', ['WAN', 'MAN', 'LAN', 'PAN'], 'C');
addQuestion('single_choice', 'info-tech', '第四章', '信息安全', 'medium',
  '信息安全的CIA三要素不包括？', ['机密性', '完整性', '可用性', '公开性'], 'D');

// ========== 信息技术 - 单选题 hard (3题) ==========
addQuestion('single_choice', 'info-tech', '第三章', '程序设计基础', 'hard',
  '在Python中，表达式 [i*2 for i in range(5)] 的结果是？',
  ['[0,2,4,6,8]', '[1,3,5,7,9]', '[0,1,2,3,4]', '[2,4,6,8,10]'], 'A');
addQuestion('single_choice', 'info-tech', '第三章', '网络技术基础', 'hard',
  'TCP协议与UDP协议的主要区别是？', ['TCP有连接、UDP无连接', 'UDP可靠、TCP不可靠', '两者都面向连接', '两者都是无连接的'], 'A');
addQuestion('single_choice', 'info-tech', '第四章', '数据库基础', 'hard',
  '数据库的范式理论中，第三范式(3NF)要求？',
  ['消除非主属性对码的部分依赖', '消除非主属性对码的传递依赖', '消除主属性对候选码的传递依赖', '以上都不是'], 'B');

// ========== 多选题 (5题) ==========
addQuestion('multi_choice', 'info-tech', '第一章', '信息技术基础', 'easy',
  '以下哪些是Microsoft Office的组件？（多选）', ['Word', 'Excel', 'Photoshop', 'PowerPoint'], ['A', 'B', 'D']);
addQuestion('multi_choice', 'info-tech', '第一章', '硬件基础', 'easy',
  '以下哪些属于输入设备？（多选）', ['键盘', '显示器', '鼠标', '打印机'], ['A', 'C']);
addQuestion('multi_choice', 'info-tech', '第三章', '网络技术基础', 'medium',
  '计算机网络的主要功能包括？（多选）', ['资源共享', '信息传输', '分布式处理', '提高计算速度'], ['A', 'B', 'C']);
addQuestion('multi_choice', 'info-tech', '第四章', '信息安全', 'hard',
  '信息安全威胁主要包括？（多选）', ['病毒攻击', '黑客入侵', '自然灾害', '人为失误'], ['A', 'B', 'D']);
addQuestion('multi_choice', 'info-tech', '第三章', '网络技术基础', 'medium',
  '以下哪些是正确的IP地址格式？（多选）', ['192.168.1.1', '255.255.255.0', '300.100.50.25', '10.0.0.1'], ['A', 'B', 'D']);

// ========== 判断题 (8题) ==========
addQuestion('true_false', 'info-tech', '第一章', '信息技术基础', 'easy',
  'Windows是一个开源的操作系统', null, '错误');
addQuestion('true_false', 'info-tech', '第一章', '硬件基础', 'easy',
  'CPU是计算机的核心部件', null, '正确');
addQuestion('true_false', 'info-tech', '第一章', '数据表示', 'easy',
  '1MB等于1000KB', null, '错误');
addQuestion('true_false', 'info-tech', '第四章', '信息安全', 'medium',
  '防火墙可以防止所有网络攻击', null, '错误');
addQuestion('true_false', 'info-tech', '第三章', '程序设计基础', 'easy',
  '算法必须有输入和输出', null, '正确');
addQuestion('true_false', 'info-tech', '第三章', '网络技术基础', 'easy',
  'HTTP协议默认使用80端口', null, '正确');
addQuestion('true_false', 'info-tech', '第三章', '程序设计基础', 'medium',
  'Python是一种编译型语言', null, '错误');
addQuestion('true_false', 'info-tech', '第四章', '数据库基础', 'medium',
  '数据库中的主键可以为空值', null, '错误');

// ========== 填空题 (5题) ==========
addQuestion('fill_blank', 'info-tech', '第三章', '网络技术基础', 'easy',
  'HTTP协议默认使用的端口号是____', null, '80');
addQuestion('fill_blank', 'info-tech', '第一章', '数据表示', 'easy',
  '1GB等于____MB', null, '1024');
addQuestion('fill_blank', 'info-tech', '第一章', '硬件基础', 'easy',
  '计算机中，CPU的中文名称是____处理器', null, '中央');
addQuestion('fill_blank', 'info-tech', '第二章', '办公软件应用', 'medium',
  '在Excel中，求平均值的函数名是____', null, 'AVERAGE');
addQuestion('fill_blank', 'info-tech', '第三章', '网络技术基础', 'medium',
  'IPv4地址由____位二进制组成', null, '32');

// ========== 通用技术 - 单选题 (8题) ==========
addQuestion('single_choice', 'general-tech', '第一章', '技术与设计基础', 'easy',
  '工艺的一般过程正确的是？',
  ['方案设计→制作→试验→评估优化', '制作→方案设计→试验→评估优化', '方案设计→制作→评估优化→试验', '试验→方案设计→制作→评估优化'], 'A');
addQuestion('single_choice', 'general-tech', '第一章', '材料与工艺', 'easy',
  '以下材料中属于天然材料的是？', ['塑料', '钢铁', '木材', '玻璃钢'], 'C');
addQuestion('single_choice', 'general-tech', '第二章', '木工工艺', 'medium',
  '榫卯结构主要用于？', ['金属加工', '木工', '焊接', '铸造'], 'B');
addQuestion('single_choice', 'general-tech', '第三章', '系统设计', 'hard',
  '系统设计的核心原则是？', ['功能优先', '美观优先', '成本最低', '人机协调'], 'D');
addQuestion('single_choice', 'general-tech', '第三章', '控制系统', 'easy',
  '控制系统的基本组成不包括？', ['控制器', '执行器', '传感器', '显示器'], 'D');
addQuestion('single_choice', 'general-tech', '第二章', '金工工艺', 'easy',
  '金工常用的划线工具是？', ['锉刀', '锯子', '划针', '锤子'], 'C');
addQuestion('single_choice', 'general-tech', '第三章', '流程设计', 'medium',
  '流程图的基本符号中，菱形表示？', ['开始/结束', '操作步骤', '判断/决策', '数据'], 'C');
addQuestion('single_choice', 'general-tech', '第三章', '电子控制', 'hard',
  '电子控制系统中，反馈的作用是？', ['放大信号', '减小误差', '存储能量', '转换能量'], 'B');

// 保存数据库
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');

console.log('\u2705 题库更新成功！');
console.log('\u603b\u9898\u76ee\u6570\uff1a' + db.questions.length);

var types = {};
db.questions.forEach(function(q) { types[q.type] = (types[q.type]||0)+1; });
console.log('\u9898\u578b\u5206\u5e03\uff1a' + JSON.stringify(types));

var subs = {};
db.questions.forEach(function(q) { subs[q.subject] = (subs[q.subject]||0)+1; });
console.log('\u79d1\u76ee\u5206\u5e03\uff1a' + JSON.stringify(subs));

var diffs = {};
db.questions.forEach(function(q) { diffs[q.difficulty] = (diffs[q.difficulty]||0)+1; });
console.log('\u96be\u5ea6\u5206\u5e03\uff1a' + JSON.stringify(diffs));
