import { LowSync } from 'lowdb';
import { JSONFileSync } from 'lowdb/node';
import * as path from 'path';
import * as fs from 'fs';

// 数据库结构类型
export interface DBSchema {
  users: any[];
  questions: any[];
  examResults: any[];
  messages: any[];
  message_reads: any[];
  schools: any[];
  settings: any;
  papers: any[];
}

// 数据库实例
let dbInstance: LowSync<DBSchema> | null = null;

// 获取数据库文件路径
const getDbPath = (): string => {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  // 生产环境：server 根目录（dist/ 的上一级）
  if (process.env.NODE_ENV === 'production') {
    return path.join(__dirname, '../db.json');
  }
  // 开发环境
  return path.join(__dirname, '../../db.json');
};

// 获取种子文件路径
const getSeedPath = (): string => {
  if (process.env.NODE_ENV === 'production') {
    return path.join(__dirname, '../db.seed.json');
  }
  return path.join(__dirname, '../../db.seed.json');
};

// 从种子文件初始化数据库
const initFromSeed = (dbPath: string, seedPath: string) => {
  try {
    if (fs.existsSync(seedPath)) {
      const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));
      fs.writeFileSync(dbPath, JSON.stringify(seedData, null, 2));
      console.log('✅ 已从种子文件初始化数据库');
    } else {
      // 种子文件不存在，创建空数据库
      const initialData: DBSchema = {
        users: [
          { id: "teacher-001", username: "teacher01", password: "123456", name: "张老师", role: "teacher", school: "昆明市第一中学", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "admin-001", username: "admin01", password: "123456", name: "管理员", role: "admin", school: "系统管理", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "admin-000", username: "admin", password: "123456", name: "系统管理员", role: "admin", school: "系统管理", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-001", username: "2025001", password: "123456", name: "李明", role: "student", school: "昆明市第一中学", grade: "高二", class: "1班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-002", username: "2025002", password: "123456", name: "王芳", role: "student", school: "昆明市第一中学", grade: "高二", class: "1班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-003", username: "2025003", password: "123456", name: "赵伟", role: "student", school: "昆明市第一中学", grade: "高二", class: "2班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-004", username: "2025004", password: "123456", name: "刘洋", role: "student", school: "昆明市第一中学", grade: "高二", class: "2班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-005", username: "2025005", password: "123456", name: "陈强", role: "student", school: "昆明市第一中学", grade: "高二", class: "3班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
          { id: "student-006", username: "2025006", password: "123456", name: "杨雪", role: "student", school: "昆明市第一中学", grade: "高二", class: "3班", isActive: true, createdAt: "2025-09-01T08:00:00.000Z" },
        ],
        questions: [],
        examResults: [],
        messages: [],
        message_reads: [],
        schools: [
          { id: "school-001", name: "昆明市第一中学", code: "53010101", type: "high", region: "昆明市", isActive: true },
          { id: "school-002", name: "曲靖市第二中学", code: "53020102", type: "high", region: "曲靖市", isActive: true },
          { id: "school-003", name: "玉溪市第三中学", code: "53030103", type: "high", region: "玉溪市", isActive: true },
        ],
        settings: { schoolName: "云南省高中考试系统", allowRegistration: false },
        papers: [],
      };
      fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
      console.log('✅ 已创建空数据库');
    }
  } catch (err) {
    console.error('❌ 初始化数据库失败:', err);
  }
};

// 默认数据（当 db.json 为空时使用）
const defaultData: DBSchema = {
  users: [],
  questions: [],
  examResults: [],
  messages: [],
  message_reads: [],
  schools: [],
  settings: {},
  papers: [],
};

// 获取数据库实例
export const getDB = (): LowSync<DBSchema> => {
  if (!dbInstance) {
    const dbPath = getDbPath();
    const seedPath = getSeedPath();

    // 如果数据库文件不存在，从种子文件初始化
    if (!fs.existsSync(dbPath)) {
      console.log('数据库文件不存在，正在初始化...');
      initFromSeed(dbPath, seedPath);
    }

    const adapter = new JSONFileSync<DBSchema>(dbPath);
    dbInstance = new LowSync(adapter, defaultData);
    dbInstance.read();
  }
  return dbInstance;
};

// 初始化数据库（确保集合存在）
export const initDB = () => {
  const db = getDB();

  if (!db.data.users) db.data.users = [];
  if (!db.data.questions) db.data.questions = [];
  if (!db.data.examResults) db.data.examResults = [];
  if (!db.data.messages) db.data.messages = [];
  if (!db.data.message_reads) db.data.message_reads = [];
  if (!db.data.schools) db.data.schools = [];
  if (!db.data.settings) db.data.settings = {};
  if (!db.data.papers) db.data.papers = [];

  db.write();
  console.log('✅ 数据库初始化完成');

  return db;
};
