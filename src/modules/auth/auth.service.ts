import jwt from 'jsonwebtoken';
import { User } from '../user/user.model.js';
import { University } from '../university/university.model.js';
import { Department } from '../department/department.model.js';
import { AuditLog } from '../audit/audit.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { jwtConfig } from '../../config/jwt.js';
import { AppError } from '../../utils/AppError.js';
import { comparePassword, hashPassword, generateRandomToken, hashToken } from '../../utils/crypto.js';
import { StudentVerificationStatus } from '../../constants/enums.js';

interface TokenPayload {
  id: string;
  email: string;
  role: string;
  isVerified: boolean;
}

export class AuthService {
  private generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, jwtConfig.accessSecret, { expiresIn: jwtConfig.accessExpiration as any });
  }

  private generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, jwtConfig.refreshSecret, { expiresIn: jwtConfig.refreshExpiration as any });
  }

  async register(data: Record<string, any>, ipAddress?: string) {
    const { name, email, password, university, department, studentId } = data;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new AppError('An account with this email already exists.', 400);
    }

    // Verify university and department exist
    const univ = await University.findById(university);
    if (!univ) throw new AppError('University not found.', 404);

    const dept = await Department.findById(department);
    if (!dept) throw new AppError('Department not found.', 404);

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      university,
      department,
      studentId,
      role: 'STUDENT', // Defaults to STUDENT
      studentVerificationStatus: StudentVerificationStatus.PENDING,
    });

    // Logging
    await AuditLog.create({
      admin: 'SYSTEM',
      action: 'USER_REGISTER',
      targetId: newUser._id.toString(),
      ipAddress,
      details: `User registered: ${email} (${name})`,
    });

    await ActivityLog.create({
      user: newUser._id as any,
      action: 'REGISTER',
      ipAddress,
      details: 'Registered campus student account',
    });

    // Generate tokens
    const payload: TokenPayload = {
      id: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
      isVerified: newUser.studentVerificationStatus === StudentVerificationStatus.APPROVED,
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Save refresh token to user document
    newUser.refreshTokens = [refreshToken];
    await newUser.save();

    // Remove sensitive fields from returned object
    const userObj = newUser.toObject() as any;
    delete userObj.password;
    delete userObj.refreshTokens;

    return {
      accessToken,
      refreshToken,
      user: userObj,
    };
  }

  async login(credentials: Record<string, any>, ipAddress?: string) {
    const { email, password } = credentials;

    const user = await User.findOne({ email }).select('+password +refreshTokens');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
      throw new AppError('Your account has been deactivated.', 403);
    }

    const isMatch = await comparePassword(password, user.password!);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const payload: TokenPayload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.studentVerificationStatus === 'APPROVED',
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Add refresh token to DB
    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push(refreshToken);
    // Limit store tokens list size to 5 to avoid document bloating
    if (user.refreshTokens.length > 5) {
      user.refreshTokens.shift();
    }
    await user.save();

    // Logs
    await ActivityLog.create({
      user: user._id as any,
      action: 'LOGIN',
      ipAddress,
      details: 'Logged into the system',
    });

    // Return profile without sensitive properties
    const userObj = user.toObject() as any;
    delete userObj.password;
    delete userObj.refreshTokens;

    return {
      accessToken,
      refreshToken,
      user: userObj,
    };
  }

  async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError('Refresh token is required.', 400);
    }

    try {
      const decoded = jwt.verify(refreshToken, jwtConfig.refreshSecret) as TokenPayload;
      const user = await User.findById(decoded.id).select('+refreshTokens');
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
        await user.save();

        await ActivityLog.create({
          user: user._id as any,
          action: 'LOGOUT',
          details: 'Logged out of the system',
        });
      }
    } catch (error) {
      // Just fail silently if token is invalid since user is logging out anyway
    }
  }

  async refreshToken(token: string) {
    if (!token) {
      throw new AppError('Refresh token is required.', 400);
    }

    try {
      const decoded = jwt.verify(token, jwtConfig.refreshSecret) as TokenPayload;
      const user = await User.findOne({ _id: decoded.id, refreshTokens: token });
      if (!user) {
        throw new AppError('Token is invalid or has been revoked.', 401);
      }

      if (!user.isActive) {
        throw new AppError('User account is deactivated.', 403);
      }

      const payload: TokenPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        isVerified: user.studentVerificationStatus === 'APPROVED',
      };

      const accessToken = this.generateAccessToken(payload);
      return { accessToken };
    } catch (error) {
      throw new AppError('Invalid or expired refresh token.', 401);
    }
  }

  async forgotPassword(email: string, ipAddress?: string) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('No account with that email address exists.', 404);
    }

    const resetToken = generateRandomToken();
    const hashedResetToken = hashToken(resetToken);

    user.passwordResetToken = hashedResetToken;
    user.passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    await ActivityLog.create({
      user: user._id as any,
      action: 'FORGOT_PASSWORD',
      ipAddress,
      details: 'Requested password reset token',
    });

    // In production we send email. For hackathon, we return the token in the API response.
    return resetToken;
  }

  async resetPassword(token: string, newPassword: string, ipAddress?: string) {
    const hashedResetToken = hashToken(token);

    const user = await User.findOne({
      passwordResetToken: hashedResetToken,
      passwordResetExpires: { $gt: new Date() },
    }).select('+password +refreshTokens');

    if (!user) {
      throw new AppError('Token is invalid or has expired.', 400);
    }

    user.password = await hashPassword(newPassword);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // Revoke active sessions
    await user.save();

    await ActivityLog.create({
      user: user._id as any,
      action: 'RESET_PASSWORD',
      ipAddress,
      details: 'Successfully reset password using token',
    });
  }

  async changePassword(userId: string, data: Record<string, any>) {
    const { oldPassword, newPassword } = data;

    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const isMatch = await comparePassword(oldPassword, user.password!);
    if (!isMatch) {
      throw new AppError('Incorrect old password.', 400);
    }

    user.password = await hashPassword(newPassword);
    await user.save();

    await ActivityLog.create({
      user: user._id as any,
      action: 'CHANGE_PASSWORD',
      details: 'Manually changed account password',
    });
  }
}
