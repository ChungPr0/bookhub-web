import React, { useRef } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useUploadAvatarMutation } from '../hooks/useUserQueries';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  fullName: string;
  tier?: string;
  onAvatarChange: (newUrl: string | null) => void;
  disabled?: boolean;
}

export const AvatarUploader: React.FC<AvatarUploaderProps> = ({
  currentAvatarUrl,
  fullName,
  onAvatarChange,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadAvatarMutation();
  const initialLetter = fullName ? fullName.trim().charAt(0).toUpperCase() : 'U';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Chỉ hỗ trợ định dạng JPEG, PNG hoặc WebP');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Dung lượng ảnh tối đa 5MB');
      e.target.value = '';
      return;
    }

    try {
      const uploadedUrl = await uploadMutation.mutateAsync(file);
      onAvatarChange(uploadedUrl);
      toast.success('Tải ảnh đại diện thành công');
    } catch {
      // Handled by mutation onError
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    onAvatarChange(null);
    toast.info('Đã gỡ ảnh đại diện');
  };

  return (
    <div className="flex items-center gap-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled || uploadMutation.isPending}
      />

      <div className="w-16 h-16 rounded-full border border-blue-200 bg-blue-50 text-blue-700 font-bold text-xl flex items-center justify-center overflow-hidden shrink-0">
        {currentAvatarUrl ? (
          <img src={currentAvatarUrl} alt={fullName} className="w-full h-full object-cover" />
        ) : (
          <span>{initialLetter}</span>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            isLoading={uploadMutation.isPending}
            leftIcon={<Upload className="w-4 h-4" />}
          >
            Đổi ảnh
          </Button>

          {currentAvatarUrl && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleRemove}
              disabled={disabled || uploadMutation.isPending}
              className="text-rose-600 hover:bg-rose-50 hover:border-rose-200"
              aria-label="Gỡ ảnh đại diện"
              title="Gỡ ảnh"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
        <p className="text-2xs text-slate-400">JPG, PNG, WebP (tối đa 5MB)</p>
      </div>
    </div>
  );
};
