import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Mail, Calendar, ArrowLeft, ShoppingBag, KeyRound } from 'lucide-react';
import { useAuthMutations } from '../hooks/useAuthMutations';
import { authApi } from '../api/authApi';
import { ApiErrorResponse } from '@/core/types/api.types';
import { AuthUser, useAuthStore } from '../store/useAuthStore';
import { AuthModalMode, useAuthModalStore } from '../store/useAuthModalStore';
import { maskPhone } from '@/core/utils/masking';
import { tokenManager } from '@/core/http/tokenManager';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { OtpInput } from './OtpInput';
import { PhoneInput } from './PhoneInput';
import { PasswordInputWithStrength } from './PasswordInputWithStrength';
import { ConfirmPasswordInput } from './ConfirmPasswordInput';
import {
  normalizePhoneToZero,
  isValidPhone,
  evaluatePasswordStrength,
} from '../schemas/authSchemas';
import { Gender, RegisterRequest } from '../types/auth.types';
import {
  loadAuthDraft,
  saveAuthDraft,
  clearRegisterDraft,
  clearForgotDraft,
  authMemoryState,
  clearAuthMemoryState,
} from '../utils/authDraftManager';
import { toast } from 'sonner';

export interface AuthCardProps {
  initialMode?: AuthModalMode;
  onSuccess?: (user: AuthUser) => void;
  onClose?: () => void;
  redirectUrl?: string | null;
  isModal?: boolean;
}

export const AuthCard: React.FC<AuthCardProps> = ({
  initialMode = 'login',
  onSuccess,
  onClose,
  redirectUrl,
  isModal = true,
}) => {
  const navigate = useNavigate();
  const initialDraft = loadAuthDraft();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  // -------------------------------------------------------------
  // LUỒNG A: ĐĂNG NHẬP (AUTH-03)
  // -------------------------------------------------------------
  const [loginPhone, setLoginPhone] = useState(() => initialDraft.loginPhone || '');
  const [loginPassword, setLoginPassword] = useState(() => authMemoryState.loginPassword || '');
  const [lockoutSeconds, setLockoutSeconds] = useState<number | null>(null);

  // -------------------------------------------------------------
  // LUỒNG B: ĐĂNG KÝ (AUTH-01 & AUTH-02) — COMPACT 5-ROW FORM
  // -------------------------------------------------------------
  const [registerPhone, setRegisterPhone] = useState(() => initialDraft.registerDraft.phone || '');
  const [registerFullName, setRegisterFullName] = useState(() => initialDraft.registerDraft.fullName || '');
  const [registerGender, setRegisterGender] = useState<Gender>(() => initialDraft.registerDraft.gender || 'OTHER');
  const [registerEmail, setRegisterEmail] = useState(() => initialDraft.registerDraft.email || '');
  const [registerBirthday, setRegisterBirthday] = useState(() => initialDraft.registerDraft.birthday || '');
  const [registerPassword, setRegisterPassword] = useState(() => authMemoryState.registerPassword || '');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState(() => authMemoryState.registerConfirmPassword || '');
  const [registerOtp, setRegisterOtp] = useState(() => authMemoryState.registerOtp || '');
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const [isOtpSent, setIsOtpSent] = useState<boolean>(() => {
    const now = Date.now();
    return Boolean(
      (initialDraft.registerDraft.otpExpiresAt && initialDraft.registerDraft.otpExpiresAt > now) ||
      (initialDraft.registerDraft.resendAvailableAt && initialDraft.registerDraft.resendAvailableAt > now)
    );
  });

  const [otpSentPhone, setOtpSentPhone] = useState<string>(
    () => normalizePhoneToZero(initialDraft.registerDraft.phone || '')
  );

  const [registerResendAvailableAt, setRegisterResendAvailableAt] = useState<number | null>(
    () => initialDraft.registerDraft.resendAvailableAt
  );
  const [registerOtpExpiresAt, setRegisterOtpExpiresAt] = useState<number | null>(
    () => initialDraft.registerDraft.otpExpiresAt
  );

  // -------------------------------------------------------------
  // LUỒNG C: QUÊN MẬT KHẨU 3 BƯỚC (AUTH-09 -> AUTH-10 -> AUTH-11)
  // -------------------------------------------------------------
  const [forgotStep, setForgotStep] = useState<1 | 2 | 3>(() => {
    if (initialDraft.forgotStep === 3 && !authMemoryState.resetToken) {
      return 1;
    }
    return initialDraft.forgotStep || 1;
  });
  const [forgotPhone, setForgotPhone] = useState(() => initialDraft.forgotDraft.phone || '');
  const [forgotOtp, setForgotOtp] = useState(() => authMemoryState.forgotOtp || '');
  const [resetToken, setResetToken] = useState(() => authMemoryState.resetToken || '');
  const [forgotNewPassword, setForgotNewPassword] = useState(() => authMemoryState.forgotNewPassword || '');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState(() => authMemoryState.forgotConfirmPassword || '');

  const [forgotResendAvailableAt, setForgotResendAvailableAt] = useState<number | null>(
    () => initialDraft.forgotDraft.resendAvailableAt
  );

  // -------------------------------------------------------------
  // LUỒNG D: ĐỔI MẬT KHẨU BẮT BUỘC (AUTH-08)
  // -------------------------------------------------------------
  const [currentPassword, setCurrentPassword] = useState(() => authMemoryState.currentPassword || '');
  const [forcedNewPassword, setForcedNewPassword] = useState(() => authMemoryState.forcedNewPassword || '');
  const [forcedConfirmPassword, setForcedConfirmPassword] = useState(() => authMemoryState.forcedConfirmPassword || '');

  const { loginMutation } = useAuthMutations();
  const phoneInputRef = useRef<HTMLInputElement>(null);

  // Unified timestamp ticker for active OTP timers
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const hasActiveTimers = Boolean(
    (registerResendAvailableAt && registerResendAvailableAt > currentTime) ||
    (registerOtpExpiresAt && registerOtpExpiresAt > currentTime) ||
    (forgotResendAvailableAt && forgotResendAvailableAt > currentTime)
  );

  useEffect(() => {
    if (!hasActiveTimers) return;
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [hasActiveTimers]);

  const registerCooldown = registerResendAvailableAt
    ? Math.max(0, Math.ceil((registerResendAvailableAt - currentTime) / 1000))
    : 0;

  const registerOtpExpires = registerOtpExpiresAt
    ? Math.max(0, Math.ceil((registerOtpExpiresAt - currentTime) / 1000))
    : 0;

  const forgotCooldown = forgotResendAvailableAt
    ? Math.max(0, Math.ceil((forgotResendAvailableAt - currentTime) / 1000))
    : 0;

  // BR-03: Real-time countdown for Account Lockout
  useEffect(() => {
    if (!lockoutSeconds || lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Caps lock detection
  const handlePasswordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.getModifierState) {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const switchMode = (newMode: AuthModalMode) => {
    setMode(newMode);
    setFieldErrors({});
    setGeneralError(null);
    if (newMode !== 'forced_change_password') {
      saveAuthDraft({ activeView: newMode });
    }
    if (isModal) {
      useAuthModalStore.getState().setMode(newMode);
    }
  };

  const handleSwitchMode = (newMode: AuthModalMode) => {
    switchMode(newMode);
    if (!isModal) {
      if (newMode === 'login') navigate('/login');
      else if (newMode === 'register') navigate('/register');
      else if (newMode === 'forgot_password') navigate('/forgot-password');
    }
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (generalError) setGeneralError(null);
  };

  const handleFinishSuccess = (user: AuthUser) => {
    setIsSubmitting(false);
    clearAuthMemoryState();
    if (onSuccess) {
      onSuccess(user);
    } else if (redirectUrl) {
      navigate(redirectUrl, { replace: true });
    } else if (onClose) {
      onClose();
    } else {
      navigate(user.role !== 'CUSTOMER' ? '/admin/dashboard' : '/', { replace: true });
    }
  };

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleValidationErrors = (error: ApiErrorResponse) => {
    if (error?.errors && Array.isArray(error.errors) && error.errors.length > 0) {
      const mapped: Record<string, string> = {};
      error.errors.forEach((item) => {
        if (item.field) {
          mapped[item.field] = item.message;
        }
      });
      setFieldErrors(mapped);
    } else {
      setGeneralError(error?.message || 'Dữ liệu không hợp lệ, vui lòng kiểm tra lại');
    }
  };

  // =========================================================================
  // 1. XỬ LÝ LUỒNG A: ĐĂNG NHẬP (AUTH-03)
  // =========================================================================
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || lockoutSeconds) return;

    const errors: Record<string, string> = {};
    const normalized = normalizePhoneToZero(loginPhone);

    if (!loginPhone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!isValidPhone(loginPhone)) {
      errors.phone = 'Số điện thoại không đúng định dạng';
    }

    if (!loginPassword.trim()) {
      errors.password = 'Vui lòng nhập mật khẩu';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    saveAuthDraft({ loginPhone: normalized });

    loginMutation.mutate(
      { phone: normalized, password: loginPassword },
      {
        onSuccess: (data) => {
          setIsSubmitting(false);
          if (data.mustChangePassword) {
            setMode('forced_change_password');
            if (isModal) {
              useAuthModalStore.getState().setMode('forced_change_password');
            }
            setCurrentPassword(loginPassword);
            authMemoryState.currentPassword = loginPassword;
            toast.info('Tài khoản yêu cầu đổi mật khẩu lần đầu để tiếp tục.');
          } else {
            handleFinishSuccess(data.user);
          }
        },
        onError: (err: unknown) => {
          setIsSubmitting(false);
          const error = err as ApiErrorResponse;

          switch (error?.code) {
            case 'ACCOUNT_TEMPORARILY_LOCKED': {
              const retryAfter =
                typeof error.details?.retryAfterSeconds === 'number'
                  ? error.details.retryAfterSeconds
                  : 900;
              setLockoutSeconds(retryAfter);
              setGeneralError('Tài khoản tạm thời bị khóa do nhập sai mật khẩu nhiều lần');
              break;
            }
            case 'INVALID_CREDENTIALS': {
              const remaining = error.details?.remainingAttempts;
              const msg =
                typeof remaining === 'number'
                  ? `Số điện thoại hoặc mật khẩu không chính xác. Còn ${remaining} lần thử trước khi tạm khóa`
                  : 'Số điện thoại hoặc mật khẩu không chính xác';
              setGeneralError(msg);
              break;
            }
            case 'ACCOUNT_LOCKED': {
              const reason = typeof error.details?.reason === 'string' ? `: ${error.details.reason}` : '';
              setGeneralError(`Tài khoản của bạn đã bị khóa bởi quản trị viên${reason}`);
              break;
            }
            case 'VALIDATION_FAILED': {
              handleValidationErrors(error);
              break;
            }
            default: {
              setGeneralError(error?.message || 'Đăng nhập không thành công');
              break;
            }
          }
        },
      }
    );
  };

  // =========================================================================
  // 2. XỬ LÝ LUỒNG B: ĐĂNG KÝ (AUTH-01 & AUTH-02)
  // =========================================================================
  const handleRegisterRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || isSendingOtp || registerCooldown > 0) return;

    const errors: Record<string, string> = {};
    const normalized = normalizePhoneToZero(registerPhone);

    if (!registerPhone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!isValidPhone(registerPhone)) {
      errors.phone = 'Số điện thoại không đúng định dạng';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSendingOtp(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const res = await authApi.requestRegisterOtp({ phone: normalized });
      const now = Date.now();
      const resendAt = now + (res.resendAfterSeconds || 60) * 1000;
      const expiresAt = now + (res.otpExpiresInSeconds || 300) * 1000;

      setRegisterResendAvailableAt(resendAt);
      setRegisterOtpExpiresAt(expiresAt);
      setOtpSentPhone(normalized);
      setIsOtpSent(true);

      saveAuthDraft({
        registerDraft: {
          phone: normalized,
          fullName: registerFullName,
          gender: registerGender,
          email: registerEmail,
          birthday: registerBirthday,
          isOtpSent: true,
          resendAvailableAt: resendAt,
          otpExpiresAt: expiresAt,
        },
      });

      toast.success('Mã xác thực OTP đã được gửi đến số điện thoại của bạn');
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'PHONE_ALREADY_REGISTERED': {
          setFieldErrors({ phone: 'Số điện thoại này đã được đăng ký, vui lòng đăng nhập' });
          break;
        }
        case 'OTP_REQUEST_TOO_FREQUENT': {
          const waitSecs = (error.details?.retryAfterSeconds as number) || 60;
          setRegisterResendAvailableAt(Date.now() + waitSecs * 1000);
          setGeneralError(`Vui lòng đợi ${waitSecs} giây trước khi yêu cầu mã OTP mới`);
          break;
        }
        case 'OTP_DAILY_LIMIT_EXCEEDED': {
          setGeneralError('Bạn đã vượt quá số lần nhận mã OTP cho phép trong ngày');
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Không thể gửi mã xác thực OTP');
          break;
        }
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};
    const normalized = normalizePhoneToZero(registerPhone);
    const trimmedOtp = registerOtp.trim();
    const trimmedName = registerFullName.trim();
    const trimmedEmail = registerEmail.trim();

    if (!registerPhone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!isValidPhone(registerPhone)) {
      errors.phone = 'Số điện thoại không đúng định dạng';
    } else if (!isOtpSent) {
      errors.phone = 'Vui lòng nhấn nút Gửi OTP để nhận mã xác thực';
    }

    if (isOtpSent && (!trimmedOtp || trimmedOtp.length !== 6)) {
      errors.otpCode = 'Mã OTP gồm đúng 6 chữ số';
    }

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 100) {
      errors.fullName = 'Họ và tên tối thiểu 2 ký tự';
    }

    const pwdStrength = evaluatePasswordStrength(registerPassword);
    if (!registerPassword) {
      errors.password = 'Vui lòng nhập mật khẩu';
    } else if (!pwdStrength.isValidBR01) {
      errors.password = 'Mật khẩu cần 8–64 ký tự gồm chữ hoa, chữ thường và số';
    }

    if (registerPassword !== registerConfirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Email không đúng định dạng';
    }

    if (registerBirthday) {
      const selected = new Date(registerBirthday);
      const today = new Date();
      if (selected >= today) {
        errors.birthday = 'Ngày sinh phải trong quá khứ';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    const payload: RegisterRequest = {
      phone: normalized,
      otpCode: trimmedOtp,
      fullName: trimmedName,
      password: registerPassword,
      gender: registerGender,
      email: trimmedEmail || null,
      birthday: registerBirthday || null,
    };

    try {
      const res = await authApi.register(payload);
      clearRegisterDraft();
      setIsOtpSent(false);
      toast.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');

      setLoginPhone(res.phone || normalized);
      setLoginPassword('');
      saveAuthDraft({ activeView: 'login', loginPhone: res.phone || normalized });
      handleSwitchMode('login');
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'OTP_INVALID': {
          const rem = error.details?.remainingAttempts;
          const msg =
            typeof rem === 'number'
              ? `Mã xác thực OTP không chính xác. Còn ${rem} lần thử`
              : 'Mã xác thực OTP không chính xác';
          setFieldErrors({ otpCode: msg });
          break;
        }
        case 'OTP_EXPIRED': {
          setFieldErrors({ otpCode: 'Mã OTP đã hết hiệu lực, vui lòng gửi lại mã mới' });
          break;
        }
        case 'OTP_ATTEMPTS_EXCEEDED': {
          setFieldErrors({ otpCode: 'Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị hủy' });
          break;
        }
        case 'EMAIL_ALREADY_IN_USE': {
          setFieldErrors({ email: 'Địa chỉ email đã được sử dụng bởi một tài khoản khác' });
          break;
        }
        case 'PHONE_ALREADY_REGISTERED': {
          setFieldErrors({ phone: 'Số điện thoại này đã được đăng ký, vui lòng đăng nhập' });
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Đăng ký tài khoản không thành công');
          break;
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // 3. XỬ LÝ LUỒNG C: QUÊN MẬT KHẨU 3 BƯỚC (AUTH-09 -> AUTH-10 -> AUTH-11)
  // =========================================================================
  const handleForgotRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};
    const normalized = normalizePhoneToZero(forgotPhone);

    if (!forgotPhone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!isValidPhone(forgotPhone)) {
      errors.phone = 'Số điện thoại không đúng định dạng';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const res = await authApi.requestForgotOtp({ phone: normalized });
      const now = Date.now();
      const resendAt = now + (res.resendAfterSeconds || 60) * 1000;
      const expiresAt = now + (res.otpExpiresInSeconds || 300) * 1000;

      setForgotResendAvailableAt(resendAt);
      setForgotStep(2);

      saveAuthDraft({
        forgotStep: 2,
        forgotDraft: {
          phone: normalized,
          resendAvailableAt: resendAt,
          otpExpiresAt: expiresAt,
        },
      });

      toast.success('Mã xác thực OTP đã được gửi đến số điện thoại của bạn.');
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'ACCOUNT_LOCKED': {
          setGeneralError('Tài khoản của bạn đã bị khóa, không thể khôi phục mật khẩu');
          break;
        }
        case 'OTP_REQUEST_TOO_FREQUENT': {
          const waitSecs = (error.details?.retryAfterSeconds as number) || 60;
          setForgotResendAvailableAt(Date.now() + waitSecs * 1000);
          setGeneralError(`Vui lòng đợi ${waitSecs} giây trước khi yêu cầu mã OTP mới`);
          break;
        }
        case 'OTP_DAILY_LIMIT_EXCEEDED': {
          setGeneralError('Bạn đã vượt quá số lần nhận mã OTP cho phép trong ngày');
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Không thể gửi mã xác thực khôi phục');
          break;
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedOtp = forgotOtp.trim();
    if (!trimmedOtp || trimmedOtp.length !== 6) {
      setFieldErrors({ otpCode: 'Mã OTP gồm đúng 6 chữ số' });
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const res = await authApi.verifyForgotOtp({
        phone: normalizePhoneToZero(forgotPhone),
        otpCode: trimmedOtp,
      });
      setResetToken(res.resetToken);
      authMemoryState.resetToken = res.resetToken;
      setForgotStep(3);

      saveAuthDraft({ forgotStep: 3 });
      toast.success('Xác thực mã OTP thành công. Vui lòng thiết lập mật khẩu mới');
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'OTP_INVALID': {
          const rem = error.details?.remainingAttempts;
          const msg =
            typeof rem === 'number'
              ? `Mã xác thực OTP không chính xác. Còn ${rem} lần thử`
              : 'Mã xác thực OTP không chính xác';
          setFieldErrors({ otpCode: msg });
          break;
        }
        case 'OTP_EXPIRED': {
          setFieldErrors({ otpCode: 'Mã OTP đã hết hiệu lực, vui lòng yêu cầu mã mới' });
          break;
        }
        case 'OTP_ATTEMPTS_EXCEEDED': {
          setFieldErrors({ otpCode: 'Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị hủy' });
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Xác thực mã OTP không thành công');
          break;
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};
    const pwdStrength = evaluatePasswordStrength(forgotNewPassword);
    if (!forgotNewPassword) {
      errors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (!pwdStrength.isValidBR01) {
      errors.newPassword = 'Mật khẩu mới cần 8–64 ký tự gồm chữ hoa, chữ thường và số';
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (!resetToken) {
      toast.error('Phiên khôi phục mật khẩu đã hết hạn. Vui lòng xác thực lại OTP.');
      setForgotStep(1);
      clearForgotDraft();
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      await authApi.resetPassword({
        phone: normalizePhoneToZero(forgotPhone),
        resetToken,
        newPassword: forgotNewPassword,
      });
      clearForgotDraft();
      setResetToken('');
      toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập.');

      setLoginPhone(normalizePhoneToZero(forgotPhone));
      setLoginPassword('');
      saveAuthDraft({ activeView: 'login', loginPhone: normalizePhoneToZero(forgotPhone) });
      handleSwitchMode('login');
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'RESET_TOKEN_EXPIRED':
        case 'RESET_TOKEN_INVALID': {
          toast.error('Phiên khôi phục mật khẩu đã hết hạn. Vui lòng thực hiện lại từ đầu');
          setForgotStep(1);
          setResetToken('');
          clearForgotDraft();
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Không thể đặt lại mật khẩu');
          break;
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // 4. XỬ LÝ LUỒNG D: ĐỔI MẬT KHẨU BẮT BUỘC (AUTH-08)
  // =========================================================================
  const handleForcedChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};
    if (!currentPassword) {
      errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    }

    const pwdStrength = evaluatePasswordStrength(forcedNewPassword);
    if (!forcedNewPassword) {
      errors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (!pwdStrength.isValidBR01) {
      errors.newPassword = 'Mật khẩu mới cần 8–64 ký tự gồm chữ hoa, chữ thường và số';
    }

    if (forcedNewPassword !== forcedConfirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);

    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword: forcedNewPassword,
      });

      tokenManager.setTokens(res.accessToken, res.refreshToken);
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          status: 'ACTIVE',
          mustChangePassword: false,
        });
      }
      clearAuthMemoryState();
      toast.success('Đổi mật khẩu thành công! Tài khoản của bạn đã được kích hoạt.');

      if (onSuccess && currentUser) {
        onSuccess({ ...currentUser, mustChangePassword: false });
      } else if (onClose) {
        onClose();
      } else if (redirectUrl) {
        navigate(redirectUrl, { replace: true });
      } else {
        navigate(currentUser && currentUser.role !== 'CUSTOMER' ? '/admin/dashboard' : '/', {
          replace: true,
        });
      }
    } catch (err: unknown) {
      const error = err as ApiErrorResponse;
      switch (error?.code) {
        case 'CURRENT_PASSWORD_INCORRECT': {
          setFieldErrors({ currentPassword: 'Mật khẩu hiện tại không chính xác' });
          break;
        }
        case 'PASSWORD_REUSED': {
          setFieldErrors({ newPassword: 'Mật khẩu mới không được trùng với mật khẩu hiện tại' });
          break;
        }
        case 'VALIDATION_FAILED': {
          handleValidationErrors(error);
          break;
        }
        default: {
          setGeneralError(error?.message || 'Đổi mật khẩu không thành công');
          break;
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full p-5 sm:p-6 bg-white text-slate-900 space-y-5">
      {/* Header */}
      <div className="space-y-3">
        <div className={isModal ? 'pr-8' : ''}>
          <h2 id="auth-modal-title" className="text-lg sm:text-xl font-bold text-slate-900">
            {mode === 'login' && 'Đăng nhập'}
            {mode === 'register' && 'Đăng ký'}
            {mode === 'forgot_password' && 'Khôi phục mật khẩu'}
            {mode === 'forced_change_password' && 'Đổi mật khẩu'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'login' && 'Đăng nhập bằng số điện thoại BookHub.'}
            {mode === 'register' && 'Tạo tài khoản mới với mã xác thực OTP.'}
            {mode === 'forgot_password' &&
              (forgotStep === 1
                ? 'Nhập số điện thoại để nhận mã OTP.'
                : forgotStep === 2
                  ? `Nhập mã OTP gửi tới ${maskPhone(normalizePhoneToZero(forgotPhone))}.`
                  : 'Thiết lập mật khẩu mới cho tài khoản.')}
            {mode === 'forced_change_password' &&
              'Cần đổi mật khẩu lần đầu để kích hoạt tài khoản.'}
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <Tabs
            fullWidth
            activeKey={mode}
            onChange={(next) => {
              if (next === 'login') {
                if (registerPhone.trim()) {
                  setLoginPhone(registerPhone);
                  saveAuthDraft({ loginPhone: registerPhone });
                }
                handleSwitchMode('login');
              } else {
                if (loginPhone.trim()) {
                  setRegisterPhone(loginPhone);
                  saveAuthDraft({
                    registerDraft: { ...initialDraft.registerDraft, phone: loginPhone },
                  });
                }
                handleSwitchMode('register');
              }
            }}
            tabs={[
              { key: 'login', label: 'Đăng nhập' },
              { key: 'register', label: 'Đăng ký' },
            ]}
          />
        )}

        {mode === 'forgot_password' && (
          <button
            type="button"
            onClick={() => handleSwitchMode('login')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại đăng nhập</span>
          </button>
        )}

        {redirectUrl === '/checkout' && (
          <Badge variant="info" size="md" className="gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Đăng nhập để hoàn tất đơn hàng</span>
          </Badge>
        )}

        {generalError && <Alert variant="error">{generalError}</Alert>}

        {lockoutSeconds !== null && (
          <Alert variant="warning" icon={<Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold">Tài khoản tạm khóa</p>
                <p className="text-2xs">Nhập sai 5 lần liên tiếp. Vui lòng chờ.</p>
              </div>
              <span className="font-mono text-xs font-bold bg-white px-2 py-1 rounded border border-amber-200 shrink-0">
                {formatCountdown(lockoutSeconds)}
              </span>
            </div>
          </Alert>
        )}
      </div>

      {/* Form Area */}
      <div>
        {/* LUỒNG A: ĐĂNG NHẬP */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-phone" className="block text-xs font-semibold text-slate-700">
                Số điện thoại
              </label>
              <PhoneInput
                ref={phoneInputRef}
                id="login-phone"
                value={loginPhone}
                onChange={(val) => {
                  setLoginPhone(val);
                  clearFieldError('phone');
                  saveAuthDraft({ loginPhone: val });
                }}
                disabled={isSubmitting || lockoutSeconds !== null}
                error={fieldErrors.phone}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Mật khẩu
                </label>
                {capsLockOn && (
                  <span className="text-3xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                    Caps Lock
                  </span>
                )}
              </div>
              <Input
                id="login-password"
                type="password"
                leftIcon={<Lock className="w-4 h-4" />}
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  authMemoryState.loginPassword = e.target.value;
                  clearFieldError('password');
                }}
                onKeyDown={handlePasswordKeyDown}
                onKeyUp={handlePasswordKeyDown}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                disabled={isSubmitting || lockoutSeconds !== null}
                error={fieldErrors.password}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (loginPhone.trim()) {
                    setForgotPhone(loginPhone);
                    saveAuthDraft({
                      forgotDraft: { ...initialDraft.forgotDraft, phone: loginPhone },
                    });
                  }
                  handleSwitchMode('forgot_password');
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isSubmitting}
              disabled={lockoutSeconds !== null}
            >
              Đăng nhập
            </Button>
          </form>
        )}

        {/* LUỒNG B: ĐĂNG KÝ */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2 items-start">
                <div className="flex-1 min-w-0">
                  <PhoneInput
                    id="reg-phone"
                    value={registerPhone}
                    onChange={(val) => {
                      setRegisterPhone(val);
                      clearFieldError('phone');
                      const normVal = normalizePhoneToZero(val);
                      if (isOtpSent && otpSentPhone && normVal !== otpSentPhone) {
                        setIsOtpSent(false);
                        setRegisterOtp('');
                        authMemoryState.registerOtp = '';
                      }
                      saveAuthDraft({
                        registerDraft: { ...initialDraft.registerDraft, phone: val },
                      });
                    }}
                    disabled={isSubmitting}
                    error={fieldErrors.phone}
                    placeholder="Số điện thoại"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleRegisterRequestOtp}
                  isLoading={isSendingOtp}
                  disabled={isSubmitting || registerCooldown > 0 || !registerPhone.trim()}
                  className="shrink-0"
                >
                  {registerCooldown > 0
                    ? `Gửi (${registerCooldown}s)`
                    : isOtpSent
                      ? 'Gửi lại'
                      : 'Gửi OTP'}
                </Button>
              </div>
            </div>

            {isOtpSent && (
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 truncate">
                    OTP gửi tới {maskPhone(normalizePhoneToZero(registerPhone))}
                  </span>
                  {registerOtpExpires > 0 && (
                    <span className="font-mono text-slate-600 shrink-0">
                      {formatCountdown(registerOtpExpires)}
                    </span>
                  )}
                </div>
                <OtpInput
                  value={registerOtp}
                  onChange={(val) => {
                    setRegisterOtp(val);
                    authMemoryState.registerOtp = val;
                    clearFieldError('otpCode');
                  }}
                  disabled={isSubmitting}
                  error={fieldErrors.otpCode}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  id="reg-fullname"
                  label="Họ và tên"
                  required
                  leftIcon={<User className="w-4 h-4" />}
                  value={registerFullName}
                  onChange={(e) => {
                    setRegisterFullName(e.target.value);
                    clearFieldError('fullName');
                    saveAuthDraft({
                      registerDraft: { ...initialDraft.registerDraft, fullName: e.target.value },
                    });
                  }}
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                  disabled={isSubmitting}
                  error={fieldErrors.fullName}
                />
              </div>

              <Select
                id="reg-gender"
                label="Giới tính"
                required
                value={registerGender}
                onChange={(e) => {
                  setRegisterGender(e.target.value as Gender);
                  clearFieldError('gender');
                  saveAuthDraft({
                    registerDraft: {
                      ...initialDraft.registerDraft,
                      gender: e.target.value as Gender,
                    },
                  });
                }}
                disabled={isSubmitting}
                error={fieldErrors.gender}
                options={[
                  { label: 'Nam', value: 'MALE' },
                  { label: 'Nữ', value: 'FEMALE' },
                  { label: 'Khác', value: 'OTHER' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                id="reg-email"
                label="Email"
                type="email"
                leftIcon={<Mail className="w-4 h-4" />}
                value={registerEmail}
                onChange={(e) => {
                  setRegisterEmail(e.target.value);
                  clearFieldError('email');
                  saveAuthDraft({
                    registerDraft: { ...initialDraft.registerDraft, email: e.target.value },
                  });
                }}
                placeholder="Tùy chọn"
                autoComplete="email"
                disabled={isSubmitting}
                error={fieldErrors.email}
              />

              <Input
                id="reg-birthday"
                label="Ngày sinh"
                type="date"
                leftIcon={<Calendar className="w-4 h-4" />}
                value={registerBirthday}
                onChange={(e) => {
                  setRegisterBirthday(e.target.value);
                  clearFieldError('birthday');
                  saveAuthDraft({
                    registerDraft: { ...initialDraft.registerDraft, birthday: e.target.value },
                  });
                }}
                disabled={isSubmitting}
                error={fieldErrors.birthday}
              />
            </div>

            <PasswordInputWithStrength
              id="reg-password"
              label="Mật khẩu"
              value={registerPassword}
              onChange={(val) => {
                setRegisterPassword(val);
                authMemoryState.registerPassword = val;
                clearFieldError('password');
              }}
              placeholder="8–64 ký tự"
              disabled={isSubmitting}
              error={fieldErrors.password}
              required
              autoComplete="new-password"
              onKeyDown={handlePasswordKeyDown}
              capsLockOn={capsLockOn}
            />

            <ConfirmPasswordInput
              id="reg-confirm-password"
              label="Xác nhận mật khẩu"
              value={registerConfirmPassword}
              targetPassword={registerPassword}
              onChange={(val) => {
                setRegisterConfirmPassword(val);
                authMemoryState.registerConfirmPassword = val;
                clearFieldError('confirmPassword');
              }}
              placeholder="Nhập lại mật khẩu"
              disabled={isSubmitting}
              error={fieldErrors.confirmPassword}
              required
              autoComplete="new-password"
              onKeyDown={handlePasswordKeyDown}
              capsLockOn={capsLockOn}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isSubmitting}
              disabled={
                !isOtpSent ||
                registerOtp.trim().length !== 6 ||
                !registerFullName.trim() ||
                !evaluatePasswordStrength(registerPassword).isValidBR01 ||
                registerPassword !== registerConfirmPassword
              }
            >
              Đăng ký
            </Button>
          </form>
        )}

        {/* LUỒNG C: QUÊN MẬT KHẨU 3 BƯỚC */}
        {mode === 'forgot_password' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-1">
              {[
                { num: 1, label: 'SĐT' },
                { num: 2, label: 'OTP' },
                { num: 3, label: 'Mật khẩu' },
              ].map((step, idx) => (
                <React.Fragment key={step.num}>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        forgotStep >= step.num
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        forgotStep >= step.num ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < 2 && <div className="flex-1 h-px bg-slate-200" />}
                </React.Fragment>
              ))}
            </div>

            {forgotStep === 1 && (
              <form onSubmit={handleForgotRequestOtp} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="forgot-phone" className="block text-xs font-semibold text-slate-700">
                    Số điện thoại
                  </label>
                  <PhoneInput
                    id="forgot-phone"
                    value={forgotPhone}
                    onChange={(val) => {
                      setForgotPhone(val);
                      clearFieldError('phone');
                      saveAuthDraft({
                        forgotDraft: { ...initialDraft.forgotDraft, phone: val },
                      });
                    }}
                    disabled={isSubmitting}
                    error={fieldErrors.phone}
                  />
                </div>

                <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                  Tiếp tục
                </Button>
              </form>
            )}

            {forgotStep === 2 && (
              <form onSubmit={handleForgotVerifyOtp} noValidate className="space-y-4">
                <div className="space-y-3 text-center">
                  <OtpInput
                    value={forgotOtp}
                    onChange={(val) => {
                      setForgotOtp(val);
                      authMemoryState.forgotOtp = val;
                      clearFieldError('otpCode');
                    }}
                    disabled={isSubmitting}
                    error={fieldErrors.otpCode}
                  />
                  <div className="flex items-center justify-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep(1);
                        setForgotOtp('');
                        authMemoryState.forgotOtp = '';
                        setFieldErrors({});
                        saveAuthDraft({ forgotStep: 1 });
                      }}
                      disabled={isSubmitting}
                      className="font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Đổi SĐT
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleForgotRequestOtp({ preventDefault: () => {} } as React.FormEvent)
                      }
                      disabled={forgotCooldown > 0 || isSubmitting}
                      className="font-semibold text-blue-600 hover:text-blue-700 disabled:text-slate-400 cursor-pointer"
                    >
                      {forgotCooldown > 0 ? `Gửi lại (${forgotCooldown}s)` : 'Gửi lại mã'}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={isSubmitting}
                  disabled={forgotOtp.trim().length !== 6}
                >
                  Tiếp tục
                </Button>
              </form>
            )}

            {forgotStep === 3 && (
              <form onSubmit={handleForgotResetPassword} noValidate className="space-y-3.5">
                <PasswordInputWithStrength
                  id="forgot-new-pwd"
                  label="Mật khẩu mới"
                  value={forgotNewPassword}
                  onChange={(val) => {
                    setForgotNewPassword(val);
                    authMemoryState.forgotNewPassword = val;
                    clearFieldError('newPassword');
                  }}
                  placeholder="8–64 ký tự"
                  disabled={isSubmitting}
                  error={fieldErrors.newPassword}
                  required
                  autoComplete="new-password"
                  onKeyDown={handlePasswordKeyDown}
                  capsLockOn={capsLockOn}
                />

                <ConfirmPasswordInput
                  id="forgot-confirm-pwd"
                  label="Xác nhận mật khẩu"
                  value={forgotConfirmPassword}
                  targetPassword={forgotNewPassword}
                  onChange={(val) => {
                    setForgotConfirmPassword(val);
                    authMemoryState.forgotConfirmPassword = val;
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="Nhập lại mật khẩu"
                  disabled={isSubmitting}
                  error={fieldErrors.confirmPassword}
                  required
                  autoComplete="new-password"
                  onKeyDown={handlePasswordKeyDown}
                  capsLockOn={capsLockOn}
                />

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={isSubmitting}
                  disabled={
                    !evaluatePasswordStrength(forgotNewPassword).isValidBR01 ||
                    forgotNewPassword !== forgotConfirmPassword
                  }
                >
                  Đặt lại mật khẩu
                </Button>
              </form>
            )}
          </div>
        )}

        {/* LUỒNG D: ĐỔI MẬT KHẨU BẮT BUỘC */}
        {mode === 'forced_change_password' && (
          <div className="space-y-3.5">
            <Alert variant="info" icon={<KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />}>
              Cần đổi mật khẩu lần đầu để kích hoạt tài khoản.
            </Alert>

            <form onSubmit={handleForcedChangePassword} noValidate className="space-y-3.5">
              <Input
                id="forced-current-pwd"
                label="Mật khẩu hiện tại"
                type="password"
                leftIcon={<Lock className="w-4 h-4" />}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  authMemoryState.currentPassword = e.target.value;
                  clearFieldError('currentPassword');
                }}
                placeholder="Nhập mật khẩu hiện tại"
                disabled={isSubmitting}
                error={fieldErrors.currentPassword}
              />

              <PasswordInputWithStrength
                id="forced-new-pwd"
                label="Mật khẩu mới"
                value={forcedNewPassword}
                onChange={(val) => {
                  setForcedNewPassword(val);
                  authMemoryState.forcedNewPassword = val;
                  clearFieldError('newPassword');
                }}
                placeholder="8–64 ký tự"
                disabled={isSubmitting}
                error={fieldErrors.newPassword}
                required
                autoComplete="new-password"
                onKeyDown={handlePasswordKeyDown}
                capsLockOn={capsLockOn}
              />

              <ConfirmPasswordInput
                id="forced-confirm-pwd"
                label="Xác nhận mật khẩu"
                value={forcedConfirmPassword}
                targetPassword={forcedNewPassword}
                onChange={(val) => {
                  setForcedConfirmPassword(val);
                  authMemoryState.forcedConfirmPassword = val;
                  clearFieldError('confirmPassword');
                }}
                placeholder="Nhập lại mật khẩu"
                disabled={isSubmitting}
                error={fieldErrors.confirmPassword}
                required
                autoComplete="new-password"
                onKeyDown={handlePasswordKeyDown}
                capsLockOn={capsLockOn}
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isSubmitting}
                disabled={
                  !currentPassword.trim() ||
                  !evaluatePasswordStrength(forcedNewPassword).isValidBR01 ||
                  forcedNewPassword !== forcedConfirmPassword
                }
              >
                Đổi mật khẩu
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
