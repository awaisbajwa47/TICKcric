/**
 * Authentic, original vector flags for national teams and official-colour
 * franchise / domestic banners (replaces OS emojis cleanly across all devices).
 */
export default function TeamFlag({ code, className = 'h-full w-full', title }) {
  const key = (code || '').toUpperCase();

  switch (key) {
    case 'PAK':
      // Official National Flag of Pakistan (1/4 white hoist, #01411C green field, crescent & 5-point star)
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Pakistan flag'}>
          <rect width="120" height="80" fill="#01411C" />
          <rect width="30" height="80" fill="#FFFFFF" />
          <circle cx="77" cy="40" r="22" fill="#FFFFFF" />
          <circle cx="83" cy="35" r="19" fill="#01411C" />
          <polygon
            fill="#FFFFFF"
            points="89,24 91.2,30.2 97.8,30.2 92.5,34 94.5,40.2 89,36.4 83.5,40.2 85.5,34 80.2,30.2 86.8,30.2"
          />
        </svg>
      );

    case 'AUS':
      // Official National Flag of Australia (Navy #00008B, Union Jack canton, Commonwealth Star & Southern Cross)
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Australia flag'}>
          <rect width="120" height="80" fill="#00008B" />
          {/* Union Jack Canton */}
          <g>
            <rect width="60" height="40" fill="#012169" />
            <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3.2" />
            <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="11" />
            <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="6.2" />
          </g>
          {/* Commonwealth 7-pointed star */}
          <polygon
            fill="#FFFFFF"
            points="30,49 32.3,55.5 39,54.2 34.4,59.2 38.8,64.5 32.2,63.2 30,69.5 27.8,63.2 21.2,64.5 25.6,59.2 21,54.2 27.7,55.5"
          />
          {/* Southern Cross Stars */}
          <circle cx="90" cy="14" r="3.4" fill="#FFFFFF" />
          <circle cx="77" cy="34" r="3.4" fill="#FFFFFF" />
          <circle cx="104" cy="30" r="3.4" fill="#FFFFFF" />
          <circle cx="90" cy="62" r="3.6" fill="#FFFFFF" />
          <circle cx="97" cy="45" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'NZ':
      // Official National Flag of New Zealand (Navy #00247D, Union Jack canton, 4 white-fimbriated red stars)
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'New Zealand flag'}>
          <rect width="120" height="80" fill="#00247D" />
          <g>
            <rect width="60" height="40" fill="#012169" />
            <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M0,0 L60,40 M60,0 L0,40" stroke="#CC142B" strokeWidth="3.2" />
            <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="11" />
            <path d="M30,0 V40 M0,20 H60" stroke="#CC142B" strokeWidth="6.2" />
          </g>
          {[
            [91, 15, 5.2],
            [79, 34, 4.8],
            [103, 30, 4.4],
            [91, 61, 5.6],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" />
              <circle cx={cx} cy={cy} r={r * 0.66} fill="#CC142B" />
            </g>
          ))}
        </svg>
      );

    case 'ENG':
      // Official Flag of England (St. George's Cross)
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'England flag'}>
          <rect width="120" height="80" fill="#FFFFFF" />
          <rect x="50" y="0" width="20" height="80" fill="#CE1124" />
          <rect x="0" y="30" width="120" height="20" fill="#CE1124" />
        </svg>
      );

    case 'LQ':
      // Lahore Qalandars — Iconic Vibrant Cricket Green & Jet Black with Gold Star Accent
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Lahore Qalandars flag'}>
          <rect width="120" height="80" fill="#0E1714" />
          <polygon points="0,0 88,0 56,80 0,80" fill="#00A859" />
          <polygon points="88,0 100,0 68,80 56,80" fill="#F5B942" />
          <polygon
            fill="#FFFFFF"
            opacity="0.92"
            points="35,23 38.5,33.2 49.5,33.2 40.6,39.6 44,50 35,43.6 26,50 29.4,39.6 20.5,33.2 31.5,33.2"
          />
          <text x="90" y="53" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="18" fontFamily="sans-serif">
            LQ
          </text>
        </svg>
      );

    case 'KK':
      // Karachi Kings — Royal Blue & Stadium Gold with Kings Crown Motif
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Karachi Kings flag'}>
          <rect width="120" height="80" fill="#082461" />
          <polygon points="0,0 120,0 120,26 0,58" fill="#0E47B5" />
          <polygon points="0,56 120,24 120,34 0,66" fill="#F5B942" />
          {/* Crown icon */}
          <path
            d="M36,48 L32,27 L46,37 L60,22 L74,37 L88,27 L84,48 Z"
            fill="#F5B942"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <rect x="36" y="51" width="48" height="5" rx="2" fill="#F5B942" />
        </svg>
      );

    case 'PZ':
      // Peshawar Zalmi — Iconic Zalmi Yellow & Jet Black Lightning Banner
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Peshawar Zalmi flag'}>
          <rect width="120" height="80" fill="#FFD100" />
          <polygon points="62,0 120,0 120,80 34,80" fill="#111827" />
          <polygon points="56,0 66,0 38,80 28,80" fill="#FFFFFF" opacity="0.9" />
          {/* Lightning bolt / storm motif */}
          <polygon points="34,16 18,44 30,44 24,66 46,36 33,36" fill="#111827" />
          <text x="86" y="50" textAnchor="middle" fill="#FFD100" fontWeight="900" fontSize="22" fontFamily="sans-serif">
            PZ
          </text>
        </svg>
      );

    case 'LHW':
      // Lahore Whites — Crisp White & Emerald Green Chevron
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Lahore Whites flag'}>
          <rect width="120" height="80" fill="#F8FAFC" />
          <polygon points="0,0 56,0 82,40 56,80 0,80" fill="#15994E" />
          <polygon points="56,0 66,0 92,40 66,80 56,80 82,40" fill="#101820" />
          <text x="34" y="47" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="18" fontFamily="sans-serif">
            LHW
          </text>
        </svg>
      );

    case 'KHB':
      // Karachi Blues — Deep Royal & Coastal Sky Blue
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Karachi Blues flag'}>
          <rect width="120" height="80" fill="#1D4ED8" />
          <polygon points="0,48 120,16 120,80 0,80" fill="#0F172A" />
          <polygon points="0,44 120,12 120,20 0,52" fill="#38BDF8" />
          <text x="60" y="54" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="20" fontFamily="sans-serif">
            KHB
          </text>
        </svg>
      );

    case 'KHW':
      // Karachi Whites — White & Royal Blue Diagonal
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Karachi Whites flag'}>
          <rect width="120" height="80" fill="#F8FAFC" />
          <polygon points="0,0 74,0 44,80 0,80" fill="#1D63D8" />
          <polygon points="74,0 84,0 54,80 44,80" fill="#F5B942" />
          <text x="34" y="47" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="17" fontFamily="sans-serif">
            KHW
          </text>
        </svg>
      );

    case 'SLK':
      // Sialkot Region — Forest Green & Stadium Gold
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Sialkot Region flag'}>
          <rect width="120" height="80" fill="#172B25" />
          <polygon points="0,0 120,0 120,28 0,62" fill="#35D07F" opacity="0.9" />
          <polygon points="0,58 120,24 120,34 0,68" fill="#F5B942" />
          <text x="60" y="52" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="20" fontFamily="sans-serif">
            SLK
          </text>
        </svg>
      );

    case 'SA':
      // Official National Flag of South Africa
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'South Africa flag'}>
          <rect width="120" height="40" fill="#E03C31" />
          <rect y="40" width="120" height="40" fill="#001489" />
          <path d="M0,0 L48,40 L0,80" fill="none" stroke="#FFFFFF" strokeWidth="22" />
          <path d="M44,40 H120" fill="none" stroke="#FFFFFF" strokeWidth="24" />
          <path d="M0,0 L46,40 L0,80 M44,40 H120" fill="none" stroke="#007749" strokeWidth="14" />
          <polygon points="0,8 37,40 0,72" fill="#FFB81C" />
          <polygon points="0,15 29,40 0,65" fill="#000000" />
        </svg>
      );

    case 'MS':
      // Multan Sultans — Iconic Sultans Teal-Green & Gold Crest Banner
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Multan Sultans flag'}>
          <rect width="120" height="80" fill="#0B3B2E" />
          <polygon points="0,0 82,0 52,80 0,80" fill="#10B981" />
          <polygon points="82,0 94,0 64,80 52,80" fill="#F5B942" />
          <polygon points="28,22 38,34 28,46 18,34" fill="#F5B942" />
          <text x="86" y="52" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="22" fontFamily="sans-serif">
            MS
          </text>
        </svg>
      );

    case 'IU':
      // Islamabad United — Iconic United Crimson Red & Stadium Gold Banner
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Islamabad United flag'}>
          <rect width="120" height="80" fill="#7F1D1D" />
          <polygon points="0,0 92,0 60,80 0,80" fill="#DC2626" />
          <polygon points="92,0 104,0 72,80 60,80" fill="#F5B942" />
          <polygon
            fill="#F5B942"
            points="32,22 35.5,32 46,32 37.5,38 40.8,48 32,42 23.2,48 26.5,38 18,32 28.5,32"
          />
          <text x="88" y="52" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="22" fontFamily="sans-serif">
            IU
          </text>
        </svg>
      );

    case 'MLR':
      // Multan Region — Multan Brick Terracotta & Teal
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Multan Region flag'}>
          <rect width="120" height="80" fill="#9A523B" />
          <polygon points="0,0 76,0 48,80 0,80" fill="#2F6F62" />
          <polygon points="76,0 86,0 58,80 48,80" fill="#F5B942" />
          <text x="60" y="50" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="19" fontFamily="sans-serif">
            MLR
          </text>
        </svg>
      );

    case 'FSW':
      // Faisalabad Wolves — Slate Navy & Amber Gold
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Faisalabad Wolves flag'}>
          <rect width="120" height="80" fill="#0F172A" />
          <polygon points="0,0 120,0 120,30 0,58" fill="#D97706" />
          <text x="60" y="52" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="19" fontFamily="sans-serif">
            FSW
          </text>
        </svg>
      );

    case 'RWP':
      // Rawalpindi Region — Pindi Forest Green & Crisp White
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Rawalpindi Region flag'}>
          <rect width="120" height="80" fill="#0E5A36" />
          <polygon points="0,0 64,0 92,40 64,80 0,80" fill="#16A34A" />
          <polygon points="64,0 74,0 102,40 74,80 64,80 92,40" fill="#F8FAFC" />
          <text x="42" y="48" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="18" fontFamily="sans-serif">
            RWP
          </text>
        </svg>
      );

    case 'ISB':
      // Islamabad Region — Royal Blue & Crimson Diagonal
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Islamabad Region flag'}>
          <rect width="120" height="80" fill="#1E3A8A" />
          <polygon points="0,0 82,0 52,80 0,80" fill="#C81E2B" />
          <polygon points="82,0 92,0 62,80 52,80" fill="#F5B942" />
          <text x="60" y="50" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="19" fontFamily="sans-serif">
            ISB
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title || 'Team flag'}>
          <rect width="120" height="80" fill="#172B25" />
          <polygon points="0,0 70,0 45,80 0,80" fill="#35D07F" />
          <text x="60" y="48" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="20" fontFamily="sans-serif">
            {key || 'CRIC'}
          </text>
        </svg>
      );
  }
}
