import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  OFFICIAL_OWNER_EMAIL,
  type ServerTokenPayload,
  createSignedSessionToken,
  verifySignedSessionToken,
  verifyFirebaseIdToken,
  timingSafeStringMatch,
} from '../utils/tokenSecurity';

interface ServerUserProgress {
  userId: string;
  email: string;
  streakCount: number;
  userXP: number;
  completedLessonIds: string[];
  masteredWordIds: string[];
  quizStats?: {
    totalQuizzesTaken: number;
    totalQuestionsAnswered: number;
    totalCorrectAnswers: number;
    bestStreak: number;
  };
  updatedAt: string;
}

const serverProgressStore = new Map<string, ServerUserProgress>();

export interface AuthenticatedRequest extends Request {
  userSession?: ServerTokenPayload;
}

const authenticateSession = async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!token) {
    req.userSession = undefined;
    return next();
  }

  // 1. Try fast HMAC server session token
  const verified = verifySignedSessionToken(token);
  if (verified) {
    req.userSession = verified;
    return next();
  }

  // 2. Fallback: verify Firebase Auth ID token directly (stateless across Vercel lambdas)
  const firebaseUser = await verifyFirebaseIdToken(token);
  if (firebaseUser && firebaseUser.email) {
    const isOwner =
      firebaseUser.emailVerified &&
      firebaseUser.email.toLowerCase() === OFFICIAL_OWNER_EMAIL.toLowerCase();
    req.userSession = {
      userId: firebaseUser.uid,
      email: firebaseUser.email,
      role: isOwner ? 'super_admin' : 'student',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 3600 * 1000,
    };
  }

  next();
};

const requireOwnerSuperAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const session = req.userSession;
  if (
    !session ||
    session.role !== 'super_admin' ||
    session.email.toLowerCase() !== OFFICIAL_OWNER_EMAIL.toLowerCase()
  ) {
    res.status(403).json({
      error: 'Access Denied: Only the official website owner (kurghinyanartyom2@gmail.com) has access to the Admin Panel.',
      authorized: false,
      ownerRequired: OFFICIAL_OWNER_EMAIL,
    });
    return;
  }
  next();
};

export function createApiApp() {
  const app = express();

  const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    const origin = req.headers.origin;
    if (origin && configuredOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(authenticateSession);

  // Healthcheck endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'hayenglish-api',
      timestamp: new Date().toISOString(),
    });
  });

  // --------------------------------------------------------------------------
  // AUTH & ROLE VERIFICATION ENDPOINTS
  // --------------------------------------------------------------------------

  app.post('/api/auth/token', async (req: AuthenticatedRequest, res: Response) => {
    const { userId, email, idToken, adminPasscode } = req.body || {};

    // Preferred path: verify authentic Firebase ID token from Google Sign-In
    if (typeof idToken === 'string' && idToken.trim().length > 0) {
      const fbUser = await verifyFirebaseIdToken(idToken.trim());
      if (!fbUser || !fbUser.email) {
        res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
        return;
      }

      const isOwner =
        fbUser.emailVerified &&
        fbUser.email.toLowerCase() === OFFICIAL_OWNER_EMAIL.toLowerCase();

      if (fbUser.email.toLowerCase() === OFFICIAL_OWNER_EMAIL.toLowerCase() && !fbUser.emailVerified) {
        res.status(403).json({ error: 'Owner email must be verified to receive super_admin role.' });
        return;
      }

      const token = createSignedSessionToken(fbUser.uid, fbUser.email);
      res.json({
        success: true,
        token,
        userId: fbUser.uid,
        email: fbUser.email,
        isOwner,
        role: isOwner ? 'super_admin' : 'student',
      });
      return;
    }

    if (!email || !userId || typeof email !== 'string' || typeof userId !== 'string') {
      res.status(400).json({ error: 'Missing userId or email' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUserId = userId.trim();
    const isOwnerEmail = cleanEmail === OFFICIAL_OWNER_EMAIL.toLowerCase();

    if (isOwnerEmail) {
      // Never mint a super_admin token without server-side authentication
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const hasValidPasscode =
        Boolean(envPasscode) &&
        typeof adminPasscode === 'string' &&
        timingSafeStringMatch(adminPasscode, envPasscode!);
      const alreadyVerifiedOwner =
        req.userSession?.role === 'super_admin' &&
        req.userSession.email.toLowerCase() === OFFICIAL_OWNER_EMAIL.toLowerCase();

      if (!hasValidPasscode && !alreadyVerifiedOwner) {
        res.status(401).json({
          error: 'Owner authentication requires verified Google Sign-In (Firebase Auth) or server ADMIN_PASSCODE.',
          requiresGoogleAuth: true,
        });
        return;
      }
    }

    const token = createSignedSessionToken(cleanUserId, cleanEmail);
    res.json({
      success: true,
      token,
      userId: cleanUserId,
      email: cleanEmail,
      isOwner: isOwnerEmail,
      role: isOwnerEmail ? 'super_admin' : 'student',
    });
  });

  app.get('/api/auth/verify', (req: AuthenticatedRequest, res: Response) => {
    const session = req.userSession;
    if (!session) {
      res.json({
        authenticated: false,
        isOwner: false,
        role: 'guest',
      });
      return;
    }

    const isOwner =
      session.role === 'super_admin' &&
      session.email.toLowerCase() === OFFICIAL_OWNER_EMAIL.toLowerCase();
    res.json({
      authenticated: true,
      email: session.email,
      userId: session.userId,
      role: session.role,
      isOwner,
    });
  });

  // --------------------------------------------------------------------------
  // STRICT OWNER-ONLY ADMIN ENDPOINTS (Enforced by requireOwnerSuperAdmin)
  // --------------------------------------------------------------------------

  app.get('/api/admin/check-access', requireOwnerSuperAdmin, (_req: AuthenticatedRequest, res: Response) => {
    res.json({
      authorized: true,
      owner: OFFICIAL_OWNER_EMAIL,
      role: 'super_admin',
      timestamp: new Date().toISOString(),
      serverMessage: 'Welcome Website Owner. Admin Desk access granted.',
    });
  });

  // --------------------------------------------------------------------------
  // USER SECURE PROGRESS & LEADERBOARD ENDPOINTS
  // --------------------------------------------------------------------------

  app.get('/api/user/progress', (req: AuthenticatedRequest, res: Response) => {
    const session = req.userSession;
    if (!session) {
      res.status(401).json({ error: 'Unauthorized: login required' });
      return;
    }

    const data = serverProgressStore.get(session.userId) || {
      userId: session.userId,
      email: session.email,
      streakCount: 1,
      userXP: 0,
      completedLessonIds: [],
      masteredWordIds: [],
      updatedAt: new Date().toISOString(),
    };

    res.json({ success: true, progress: data });
  });

  app.post('/api/user/progress', (req: AuthenticatedRequest, res: Response) => {
    const session = req.userSession;
    if (!session) {
      res.status(401).json({ error: 'Unauthorized: login required' });
      return;
    }

    const { streakCount, userXP, completedLessonIds, masteredWordIds, quizStats } = req.body || {};
    const existing = serverProgressStore.get(session.userId);

    const previousXP = existing ? existing.userXP : 0;
    const safeXP = typeof userXP === 'number' && userXP >= 0 ? Math.min(userXP, previousXP + 500) : previousXP;

    const updated: ServerUserProgress = {
      userId: session.userId,
      email: session.email,
      streakCount: typeof streakCount === 'number' ? Math.max(1, streakCount) : 1,
      userXP: safeXP,
      completedLessonIds: Array.isArray(completedLessonIds) ? completedLessonIds.map(String) : [],
      masteredWordIds: Array.isArray(masteredWordIds) ? masteredWordIds.map(String) : [],
      quizStats: quizStats && typeof quizStats === 'object' ? quizStats : existing?.quizStats,
      updatedAt: new Date().toISOString(),
    };

    serverProgressStore.set(session.userId, updated);
    res.json({ success: true, progress: updated });
  });

  app.get('/api/leaderboard', (req: AuthenticatedRequest, res: Response) => {
    const currentUserId = req.userSession?.userId;
    const mockLeaders = [
      { id: 'usr_arm', name: 'Արմեն Դավթյան (Armen)', avatar: '👨‍💻', userXP: 1450, streakCount: 28, levelNumber: 6, levelTitleHy: 'Անգլերենի վիրտուոզ', levelTitleEn: 'Fluent Virtuoso' },
      { id: 'usr_ana', name: 'Անահիտ Ղազարյան (Anahit)', avatar: '🏔️', userXP: 980, streakCount: 14, levelNumber: 5, levelTitleHy: 'Սահուն հաղորդակից', levelTitleEn: 'Confident Speaker' },
      { id: 'usr_tig', name: 'Տիգրան Պետրոսյան (Tigran)', avatar: '⚡', userXP: 680, streakCount: 9, levelNumber: 4, levelTitleHy: 'Բառապաշարի վարպետ', levelTitleEn: 'Vocabulary Master' },
      { id: 'usr_son', name: 'Սոնա Մանուկյան (Sona)', avatar: '🌟', userXP: 420, streakCount: 6, levelNumber: 3, levelTitleHy: 'Անգլերենի գիտակ', levelTitleEn: 'Language Seeker' },
      { id: 'usr_dav', name: 'Դավիթ Կարապետյան (David)', avatar: '🎯', userXP: 290, streakCount: 4, levelNumber: 3, levelTitleHy: 'Անգլերենի գիտակ', levelTitleEn: 'Language Seeker' },
    ];

    const leaders = [...mockLeaders];

    if (currentUserId && serverProgressStore.has(currentUserId)) {
      const userProg = serverProgressStore.get(currentUserId)!;
      leaders.push({
        id: userProg.userId,
        name: req.userSession?.email === OFFICIAL_OWNER_EMAIL ? 'Artyom Kurghinyan (👑 Տեր)' : 'Դուք (You)',
        avatar: req.userSession?.email === OFFICIAL_OWNER_EMAIL ? '👑' : '🎓',
        userXP: userProg.userXP,
        streakCount: userProg.streakCount,
        levelNumber: Math.min(8, Math.floor(userProg.userXP / 250) + 1),
        levelTitleHy: 'Ակտիվ սովորող',
        levelTitleEn: 'Active Learner',
      });
    }

    leaders.sort((a, b) => b.userXP - a.userXP);
    const ranked = leaders.map((u, i) => ({
      ...u,
      rank: i + 1,
      isCurrentUser: u.id === currentUserId,
    }));

    res.json({ success: true, leaders: ranked });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  return app;
}
