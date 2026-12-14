import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Award, Coins, KeyRound, LogOut, Lock } from 'lucide-react';
import { useUserProfileQuery, useUpdateProfileMutation } from '../hooks/useUserQueries';
import { TierProgressBar } from '../components/TierProgressBar';
import { PointHistorySection } from '../components/PointHistorySection';
import { AvatarUploader } from '../components/AvatarUploader';
import { updateProfileSchema, UpdateProfileFormData } from '../schemas/userSchemas';
import { evaluatePasswordStrength } from '@/modules/auth/schemas/authSchemas';
import { authApi } from '@/modules/auth/api/authApi';
import { useAuthMutations } from '@/modules/auth/hooks/useAuthMutations';
import { PasswordInputWithStrength } from '@/modules/auth/components/PasswordInputWithStrength';
import { ConfirmPasswordInput } from '@/modules/auth/components/ConfirmPasswordInput';
import { tokenManager } from '@/core/http/tokenManager';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { Skeleton } from '@/components/ui/Skeleton';
import { maskPhone } from '@/core/utils/masking';
import { toast } from 'sonner';

type ProfileTab = 'info' | 'tier' | 'points' | 'password';

export const CustomerProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const { data: profile, isLoading } = useUserProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const { logoutAllMutation } = useAuthMutations();

  const [userAvatarOverride, setUserAvatarOverride] = useState<string | null | undefined>(
    undefined
  );
  const avatarUrl =
    userAvatarOverride !== undefined ? userAvatarOverride : profile?.avatarUrl || null;

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      fullName: profile?.fullName || '',
      email: profile?.email || '',
      gender: profile?.gender || 'OTHER',
      birthday: profile?.birthday || profile?.dateOfBirth || '',
      avatarUrl: profile?.avatarUrl || '',
    },
  });

  const onUpdateProfile = (data: UpdateProfileFormData) => {
    updateProfileMutation.mutate(
      {
        fullName: data.fullName,
        email: data.email || null,
        gender: data.gender || 'OTHER',
        birthday: data.birthday || null,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : null,
      },
      {
        onSuccess: () => {
          setUserAvatarOverride(undefined);
        },
      }
    );
  };

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({});

  const handlePasswordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(Boolean(e.getModifierState && e.getModifierState('CapsLock')));
  };

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!currentPassword.trim()) {
      errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    }
    if (!newPassword.trim()) {
      errors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (!evaluatePasswordStrength(newPassword).isValidBR01) {
      errors.newPassword = 'Mật khẩu mới cần 8–64 ký tự gồm chữ hoa, chữ thường và số';
    }
    if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }
    if (Object.keys(errors).length > 0) {
      setPasswordFieldErrors(errors);
      return;
    }
    setPasswordFieldErrors({});
    setIsChangingPassword(true);
    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword,
      });
      tokenManager.setTokens(res.accessToken, res.refreshToken);
      toast.success('Đổi mật khẩu thành công');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const error = err as {
        code?: string;
        message?: string;
        errors?: Array<{ field?: string; message: string }>;
      };
      if (error?.code === 'CURRENT_PASSWORD_INCORRECT') {
        setPasswordFieldErrors({ currentPassword: 'Mật khẩu hiện tại không chính xác' });
        toast.error('Mật khẩu hiện tại không chính xác');
      } else if (error?.code === 'PASSWORD_REUSED') {
        setPasswordFieldErrors({
          newPassword: 'Mật khẩu mới không được trùng với mật khẩu hiện tại',
        });
        toast.error('Mật khẩu mới không được trùng với mật khẩu hiện tại');
      } else if (
        error?.code === 'VALIDATION_FAILED' &&
        Array.isArray(error.errors) &&
        error.errors.length > 0
      ) {
        const mapped: Record<string, string> = {};
        error.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setPasswordFieldErrors(mapped);
        toast.error(error.errors[0].message || 'Dữ liệu mật khẩu không hợp lệ');
      } else {
        toast.error(error?.message || 'Đổi mật khẩu không thành công');
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="space-y-2 pb-4 border-b border-slate-200">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hồ sơ cá nhân"
        description="Quản lý thông tin tài khoản, hạng thành viên và điểm thưởng."
      />

      <Tabs<ProfileTab>
        activeKey={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: 'info', label: 'Hồ sơ', icon: <User className="w-4 h-4" /> },
          { key: 'tier', label: 'Hạng thẻ', icon: <Award className="w-4 h-4" /> },
          { key: 'points', label: 'Điểm thưởng', icon: <Coins className="w-4 h-4" /> },
          { key: 'password', label: 'Mật khẩu', icon: <KeyRound className="w-4 h-4" /> },
        ]}
      />

      {/* Tab 1: Profile Info */}
      {activeTab === 'info' && (
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-5" noValidate>
            <div className="pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <AvatarUploader
                currentAvatarUrl={avatarUrl}
                fullName={profile?.fullName || ''}
                tier={profile?.tier || profile?.membershipTier || 'BRONZE'}
                onAvatarChange={(newUrl) => {
                  setUserAvatarOverride(newUrl);
                  setProfileValue('avatarUrl', newUrl, { shouldDirty: true });
                }}
                disabled={updateProfileMutation.isPending}
              />

              <div className="text-xs text-slate-500 sm:text-right">
                <span>Số điện thoại: </span>
                <strong className="text-slate-900 font-mono font-semibold">
                  {maskPhone(profile?.phone)}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Họ và tên"
                required
                error={profileErrors.fullName?.message}
                {...registerProfile('fullName')}
              />

              <Input
                label="Email"
                type="email"
                placeholder="name@example.com"
                error={profileErrors.email?.message}
                {...registerProfile('email')}
              />

              <Select
                label="Giới tính"
                options={[
                  { label: 'Nam', value: 'MALE' },
                  { label: 'Nữ', value: 'FEMALE' },
                  { label: 'Khác', value: 'OTHER' },
                ]}
                {...registerProfile('gender')}
              />

              <Input
                label="Ngày sinh"
                type="date"
                error={profileErrors.birthday?.message}
                {...registerProfile('birthday')}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={updateProfileMutation.isPending}>
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tab 2: Tier */}
      {activeTab === 'tier' && profile && (
        <TierProgressBar
          tier={profile.tier || profile.membershipTier || 'BRONZE'}
          progressPercent={
            profile.tierProgress?.progressPercent ?? profile.tierProgressPercent ?? 0
          }
          totalSpent={profile.totalSpent ?? 0}
          pointsToNextTier={
            profile.tierProgress?.amountToNextTier ?? profile.pointsToNextTier ?? 0
          }
          nextTier={profile.tierProgress?.nextTier}
          nextTierThreshold={profile.tierProgress?.nextTierThreshold}
        />
      )}

      {/* Tab 3: Points History */}
      {activeTab === 'points' && <PointHistorySection />}

      {/* Tab 4: Change Password */}
      {activeTab === 'password' && (
        <div className="max-w-lg space-y-4">
          <Card className="p-5 sm:p-6">
            <form onSubmit={onChangePassword} className="space-y-4" noValidate>
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Đổi mật khẩu</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tối thiểu 8 ký tự gồm chữ hoa, chữ thường và chữ số.
                </p>
              </div>

              <Input
                id="profile-current-password"
                label="Mật khẩu hiện tại"
                type="password"
                required
                leftIcon={<Lock className="w-4 h-4" />}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                onKeyDown={handlePasswordKeyDown}
                placeholder="Nhập mật khẩu hiện tại"
                error={passwordFieldErrors.currentPassword}
                autoComplete="current-password"
              />

              <PasswordInputWithStrength
                id="profile-new-password"
                label="Mật khẩu mới"
                value={newPassword}
                onChange={setNewPassword}
                error={passwordFieldErrors.newPassword}
                capsLockOn={capsLockOn}
                onKeyDown={handlePasswordKeyDown}
                placeholder="Nhập mật khẩu mới"
                required
              />

              <ConfirmPasswordInput
                id="profile-confirm-password"
                label="Xác nhận mật khẩu"
                value={confirmPassword}
                targetPassword={newPassword}
                onChange={setConfirmPassword}
                error={passwordFieldErrors.confirmPassword}
                capsLockOn={capsLockOn}
                onKeyDown={handlePasswordKeyDown}
                placeholder="Nhập lại mật khẩu mới"
                required
              />

              <Button type="submit" className="w-full" isLoading={isChangingPassword}>
                Cập nhật mật khẩu
              </Button>
            </form>
          </Card>

          <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900">Phiên đăng nhập</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Đăng xuất khỏi tất cả thiết bị đang đăng nhập.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="text-rose-600 border-rose-200 hover:bg-rose-50 shrink-0"
              leftIcon={<LogOut className="w-4 h-4" />}
              isLoading={logoutAllMutation.isPending}
              onClick={() =>
                logoutAllMutation.mutate(undefined, {
                  onSettled: () => navigate('/'),
                })
              }
            >
              Đăng xuất tất cả
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};
