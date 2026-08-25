const { PrismaClient } = require('@prisma/client');
const { extractClientInfo, logUserActivity } = require('../middleware/authMiddleware');

const prisma = new PrismaClient();

// GET /api/user/profile
async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        profile: true,
        _count: {
          select: {
            savedBuilds: true,
            orders: true,
            wishlist: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    const { password, ...userData } = user;

    return res.json({ user: userData });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ message: 'Failed to fetch user profile' });
  }
}

// PUT /api/user/profile
async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    const {
      name,
      phone,
      profileImage,
      address,
      city,
      state,
      country,
      pincode,
      preferredLanguage,
      budgetPreference,
      favoriteBrand
    } = req.body;

    // Update User root fields
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name !== undefined ? name : undefined,
        phone: phone !== undefined ? phone : undefined,
        profileImage: profileImage !== undefined ? profileImage : undefined,
        profile: {
          upsert: {
            create: {
              address,
              city,
              state,
              country,
              pincode,
              preferredLanguage,
              budgetPreference,
              favoriteBrand
            },
            update: {
              address: address !== undefined ? address : undefined,
              city: city !== undefined ? city : undefined,
              state: state !== undefined ? state : undefined,
              country: country !== undefined ? country : undefined,
              pincode: pincode !== undefined ? pincode : undefined,
              preferredLanguage: preferredLanguage !== undefined ? preferredLanguage : undefined,
              budgetPreference: budgetPreference !== undefined ? budgetPreference : undefined,
              favoriteBrand: favoriteBrand !== undefined ? favoriteBrand : undefined
            }
          }
        }
      },
      include: { profile: true }
    });

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, userId, 'Profile Information Updated', clientInfo.ipAddress);

    const { password, ...userData } = updatedUser;
    return res.json({
      message: 'Profile updated successfully',
      user: userData
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
}

// GET /api/user/activity
async function getActivityLogs(req, res) {
  try {
    const logs = await prisma.activityLog.findMany({
      where: { userId: req.user.id },
      orderBy: { timestamp: 'desc' },
      take: 50
    });

    return res.json({ activityLogs: logs });
  } catch (error) {
    console.error('Get Activity Logs Error:', error);
    res.status(500).json({ message: 'Failed to fetch activity logs' });
  }
}

// GET /api/user/sessions
async function getUserSessions(req, res) {
  try {
    const sessions = await prisma.userSession.findMany({
      where: {
        userId: req.user.id,
        expiresAt: { gt: new Date() }
      },
      orderBy: { loginTime: 'desc' },
      select: {
        id: true,
        ipAddress: true,
        deviceName: true,
        browser: true,
        operatingSystem: true,
        loginTime: true,
        expiresAt: true
      }
    });

    return res.json({ sessions });
  } catch (error) {
    console.error('Get Sessions Error:', error);
    res.status(500).json({ message: 'Failed to fetch active sessions' });
  }
}

// DELETE /api/user/sessions/:id
async function revokeSession(req, res) {
  try {
    const sessionId = req.params.id;

    const session = await prisma.userSession.findFirst({
      where: {
        id: sessionId,
        userId: req.user.id
      }
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    await prisma.userSession.delete({
      where: { id: sessionId }
    });

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, req.user.id, `Session Revoked (${session.browser} - ${session.ipAddress})`, clientInfo.ipAddress);

    return res.json({ message: 'Session revoked successfully' });
  } catch (error) {
    console.error('Revoke Session Error:', error);
    res.status(500).json({ message: 'Failed to revoke session' });
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getActivityLogs,
  getUserSessions,
  revokeSession
};
