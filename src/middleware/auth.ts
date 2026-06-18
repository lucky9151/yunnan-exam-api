import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';

// 扩展Express Request类型
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// 认证中间件
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ code: 401, message: '未提供认证令牌' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'yunnan-exam-secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: '认证失败' });
  }
};

// 角色中间件
export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ code: 401, message: '未认证' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ code: 403, message: '权限不足' });
    }

    next();
  };
};
