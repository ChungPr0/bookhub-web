import { z } from 'zod';
import { normalizePhoneToZero, passwordRegex, phoneRegex } from '@/modules/auth/schemas/authSchemas';

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ và tên tối thiểu 2 ký tự')
    .max(100, 'Họ và tên tối đa 100 ký tự'),
  email: z
    .string()
    .trim()
    .email('Email không đúng định dạng')
    .max(150, 'Email tối đa 150 ký tự')
    .optional()
    .or(z.literal(''))
    .nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().nullable(),
  birthday: z
    .string()
    .optional()
    .or(z.literal(''))
    .nullable()
    .refine((val) => {
      if (!val) return true;
      const date = new Date(val);
      if (isNaN(date.getTime())) return false;
      const today = new Date();
      return date < today;
    }, {
      message: 'Ngày sinh phải trong quá khứ',
    }),
  dateOfBirth: z.string().optional().or(z.literal('')).nullable(),
  avatarUrl: z.string().url('Đường dẫn ảnh không hợp lệ').optional().or(z.literal('')).nullable(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

export const addressSchema = z.object({
  receiverName: z
    .string()
    .trim()
    .min(2, 'Tên người nhận tối thiểu 2 ký tự')
    .max(100, 'Tên người nhận tối đa 100 ký tự'),
  receiverPhone: z
    .string()
    .trim()
    .transform(normalizePhoneToZero)
    .refine((val) => phoneRegex.test(val), 'Số điện thoại không đúng định dạng'),
  province: z.string().trim().min(1, 'Vui lòng chọn Tỉnh/Thành phố'),
  district: z.string().trim().min(1, 'Vui lòng chọn Quận/Huyện'),
  ward: z.string().trim().min(1, 'Vui lòng chọn Phường/Xã'),
  detailAddress: z
    .string()
    .trim()
    .min(5, 'Địa chỉ cụ thể tối thiểu 5 ký tự')
    .max(255, 'Địa chỉ cụ thể tối đa 255 ký tự'),
  isDefault: z.boolean(),
});

export type AddressFormData = z.infer<typeof addressSchema>;

export const createStaffSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ và tên tối thiểu 2 ký tự').max(100),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không đúng định dạng'),
  password: z.string().regex(passwordRegex, 'Mật khẩu phải từ 8-64 ký tự, có chữ hoa, chữ thường và số'),
  role: z.enum(['STAFF', 'MANAGER', 'ADMIN']),
});

export type CreateStaffFormData = z.infer<typeof createStaffSchema>;

