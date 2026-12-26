import { z } from 'zod';
import { positiveId } from './common.schema.js';

export const PRODUCT_SORT_OPTIONS = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'name_asc',
  'name_desc',
];

export const MY_PRODUCT_VISIBILITY_OPTIONS = ['all', 'visible', 'hidden'];

export const positiveIdParam = z
  .union([
    z.number(),
    z.string().trim().regex(/^\d+$/, 'Mã định danh phải là số nguyên dương'),
  ])
  .transform((value) => Number(value))
  .pipe(positiveId);

const optionalTrimmedString = (maxLength) =>
  z.preprocess(
    (value) => {
      if (value === undefined || value === null) return undefined;
      const trimmed = String(value).trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z.string().max(maxLength).optional(),
  );

const optionalPositiveIntQuery = z.preprocess(
  (value) => (value === undefined || value === null || value === '' ? undefined : value),
  positiveIdParam.optional(),
);

const optionalNonNegativeNumberQuery = z.preprocess(
  (value) => (value === undefined || value === null || value === '' ? undefined : value),
  z
    .union([
      z.number(),
      z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'Giá phải là số không âm hợp lệ'),
    ])
    .transform((value) => Number(value))
    .pipe(z.number().min(0).max(999999999999.99))
    .optional(),
);

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tên danh mục không được để trống')
    .max(120, 'Tên danh mục tối đa 120 ký tự'),
});

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tên sản phẩm không được để trống')
    .max(200, 'Tên sản phẩm tối đa 200 ký tự'),
  categoryId: positiveId,
  price: z.number().min(0, 'Giá sản phẩm không được âm').max(999999999999.99).multipleOf(0.01),
  stock: z.number().int('Tồn kho phải là số nguyên').min(0, 'Tồn kho không được âm').max(4294967295).optional(),
  description: z.string().trim().nullish(),
  imageUrl: z.string().trim().max(2048, 'Đường dẫn ảnh tối đa 2048 ký tự').nullish(),
});

export const updateProductSchema = createProductSchema.partial().refine(
  (changes) => Object.keys(changes).length > 0,
  'Vui lòng cung cấp ít nhất một trường sản phẩm cần sửa',
);

export const setProductVisibilitySchema = z.object({
  isVisible: z.boolean({ message: 'Trạng thái hiển thị phải là giá trị đúng/sai' }),
});

export const listProductsQuerySchema = z
  .object({
    search: optionalTrimmedString(200),
    q: optionalTrimmedString(200),
    categoryId: optionalPositiveIntQuery,
    minPrice: optionalNonNegativeNumberQuery,
    maxPrice: optionalNonNegativeNumberQuery,
    sort: z.preprocess(
      (value) => (value === undefined || value === null || value === '' ? 'newest' : String(value).trim()),
      z.enum(PRODUCT_SORT_OPTIONS, {
        message: `Giá trị sắp xếp không hợp lệ (${PRODUCT_SORT_OPTIONS.join(', ')})`,
      }),
    ),
    page: z.preprocess(
      (value) => (value === undefined || value === null || value === '' ? 1 : value),
      positiveIdParam,
    ),
    limit: z.preprocess(
      (value) => (value === undefined || value === null || value === '' ? 20 : value),
      positiveIdParam.refine((value) => value <= 100, 'Giới hạn mỗi trang tối đa 100 sản phẩm'),
    ),
  })
  .refine(
    (query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice,
    {
      message: 'Giá tối thiểu không được lớn hơn giá tối đa',
      path: ['minPrice'],
    },
  )
  .transform(({ q, search, ...rest }) => ({
    ...rest,
    search: search ?? q,
  }));

export const listMyProductsQuerySchema = z.object({
  search: optionalTrimmedString(200),
  categoryId: optionalPositiveIntQuery,
  visibility: z.preprocess(
    (value) => (value === undefined || value === null || value === '' ? 'all' : String(value).trim()),
    z.enum(MY_PRODUCT_VISIBILITY_OPTIONS, {
      message: `Bộ lọc hiển thị không hợp lệ (${MY_PRODUCT_VISIBILITY_OPTIONS.join(', ')})`,
    }),
  ),
  sort: z.preprocess(
    (value) => (value === undefined || value === null || value === '' ? 'newest' : String(value).trim()),
    z.enum(PRODUCT_SORT_OPTIONS, {
      message: `Giá trị sắp xếp không hợp lệ (${PRODUCT_SORT_OPTIONS.join(', ')})`,
    }),
  ),
});
