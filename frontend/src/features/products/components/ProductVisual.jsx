import { useState } from 'react'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function resolveVisualTheme(categoryName, productName) {
  const combined = `${normalizeText(categoryName)} ${normalizeText(productName)}`

  if (combined.includes('dien thoai') || combined.includes('phone')) {
    return { kind: 'phone', bgClass: 'bg-[#e5efff]' }
  }
  if (
    combined.includes('phu kien') ||
    combined.includes('tai nghe') ||
    combined.includes('cap sac') ||
    combined.includes('gia do')
  ) {
    return { kind: 'accessory', bgClass: 'bg-[#e3f2f8]' }
  }
  if (combined.includes('sach') || combined.includes('lap trinh') || combined.includes('bua com')) {
    return { kind: 'book', bgClass: 'bg-[#ecebfa]' }
  }
  if (
    combined.includes('gia dung') ||
    combined.includes('binh giu nhiet') ||
    combined.includes('den ban') ||
    combined.includes('hop com')
  ) {
    return { kind: 'homeware', bgClass: 'bg-[#e3f1f1]' }
  }
  if (
    combined.includes('thoi trang') ||
    combined.includes('ao thun') ||
    combined.includes('tui vai') ||
    combined.includes('mu luoi trai')
  ) {
    return { kind: 'fashion', bgClass: 'bg-[#e9edf5]' }
  }
  return { kind: 'default', bgClass: 'bg-[#edf3fb]' }
}

function CategoryIllustration({ kind, className }) {
  switch (kind) {
    case 'phone':
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#bfd3f2" />
          <rect x="44" y="18" width="40" height="72" rx="9" fill="#5e87db" stroke="#1d3560" strokeWidth="3" />
          <rect x="36" y="24" width="40" height="72" rx="9" fill="#2c60c8" stroke="#1d3560" strokeWidth="3" />
          <rect x="42" y="32" width="28" height="54" rx="4" fill="#8cb4f5" />
          <path d="M42 74L70 46V64L48 86H42V74Z" fill="#b7d4ff" />
          <rect x="51" y="27" width="10" height="2.5" rx="1.25" fill="#d9e8ff" />
        </svg>
      )
    case 'accessory':
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#bddce8" />
          <circle cx="44" cy="40" r="9" fill="#ffffff" stroke="#2453b3" strokeWidth="3" />
          <path d="M48 47V64" stroke="#2453b3" strokeWidth="4" strokeLinecap="round" />
          <circle cx="76" cy="40" r="9" fill="#ffffff" stroke="#2453b3" strokeWidth="3" />
          <path d="M72 47V64" stroke="#2453b3" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="60" width="60" height="34" rx="14" fill="#d9ecff" stroke="#1d3560" strokeWidth="3" />
          <path d="M31 74H89" stroke="#2453b3" strokeWidth="2.5" />
          <circle cx="60" cy="83" r="3" fill="#2453b3" />
        </svg>
      )
    case 'book':
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#cecbe8" />
          <path d="M35 28L75 18L92 84L52 94L35 28Z" fill="#234db3" stroke="#162d63" strokeWidth="3" strokeLinejoin="round" />
          <path d="M35 28L42 26L59 92L52 94L35 28Z" fill="#183882" />
          <path d="M47 41L71 35" stroke="#b9d1ff" strokeWidth="4" strokeLinecap="round" />
          <path d="M51 53L73 47" stroke="#85afff" strokeWidth="3" strokeLinecap="round" />
          <path d="M55 64L70 60" stroke="#85afff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
    case 'homeware':
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="103" rx="28" ry="6" fill="#bed8d9" />
          <rect x="44" y="18" width="32" height="12" rx="4" fill="#1d3560" />
          <rect x="40" y="30" width="40" height="68" rx="12" fill="#2357c5" stroke="#162d63" strokeWidth="3" />
          <rect x="48" y="38" width="8" height="50" rx="4" fill="#4f83eb" opacity="0.7" />
          <path d="M53 60L59 67L70 54" stroke="#dbeafe" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'fashion':
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#cad3e2" />
          <path d="M46 38C46 28 52 22 60 22C68 22 74 28 74 38" stroke="#1d3560" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M34 38H86L91 93H29L34 38Z" fill="#d8be98" stroke="#8c6d46" strokeWidth="3" strokeLinejoin="round" />
          <path d="M78 38H86L91 93H82L78 38Z" fill="#b99c74" />
          <text x="58" y="70" textAnchor="middle" fill="#1d3560" fontSize="14" fontWeight="700" fontFamily="sans-serif">
            USM
          </text>
        </svg>
      )
    default:
      return (
        <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#c7d8ee" />
          <path d="M60 22L92 38V78L60 94L28 78V38L60 22Z" fill="#4f83eb" stroke="#1d3560" strokeWidth="3" strokeLinejoin="round" />
          <path d="M28 38L60 54L92 38" stroke="#1d3560" strokeWidth="3" strokeLinejoin="round" />
          <path d="M60 54V94" stroke="#1d3560" strokeWidth="3" />
          <path d="M60 22L92 38L60 54L28 38L60 22Z" fill="#8bb4f7" />
        </svg>
      )
  }
}

function ImageWithFallback({ src, alt, fallback }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return fallback
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  )
}

const SIZE_CLASSES = {
  sm: { container: 'h-12 w-12 rounded-xl', svg: 'h-9 w-9' },
  md: { container: 'aspect-[4/3] w-full rounded-xl', svg: 'h-24 w-24' },
  wide: { container: 'h-44 w-full rounded-xl sm:h-48', svg: 'h-28 w-28' },
  lg: { container: 'aspect-[4/3] w-full rounded-2xl', svg: 'h-44 w-44 sm:h-52 sm:w-52' },
}

export default function ProductVisual({
  imageUrl,
  name,
  categoryName,
  size = 'md',
  className = '',
}) {
  const theme = resolveVisualTheme(categoryName, name)
  const sizeConfig = SIZE_CLASSES[size] ?? SIZE_CLASSES.md
  const trimmedUrl = typeof imageUrl === 'string' ? imageUrl.trim() : ''

  const fallbackNode = <CategoryIllustration kind={theme.kind} className={sizeConfig.svg} />

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden ${theme.bgClass} ${sizeConfig.container} ${className}`}
    >
      {trimmedUrl ? (
        <ImageWithFallback
          key={trimmedUrl}
          src={trimmedUrl}
          alt={name || categoryName || 'Sản phẩm USMall'}
          fallback={fallbackNode}
        />
      ) : (
        fallbackNode
      )}
    </div>
  )
}
