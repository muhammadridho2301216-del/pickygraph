import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'rfx-super-secret-key-2024';

export const verifyToken = (req: Request) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Unauthorized');
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as any;
  } catch (e) {
    throw new Error('Invalid token');
  }
};
