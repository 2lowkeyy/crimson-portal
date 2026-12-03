import React from 'react';

// Official Harvard Crimson Veritas Shield SVG
export const HarvardShield = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    {/* Shield Base Shape */}
    <path
      d="M50 0C50 0 8 5 8 40C8 85 50 118 50 120C50 118 92 85 92 40C92 5 50 0 50 0Z"
      fill="#A51C30"
    />
    {/* Inner Border */}
    <path
      d="M50 4C50 4 12 9 12 41C12 82 50 113 50 115C50 113 88 82 88 41C88 9 50 4 50 4Z"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      fill="#A51C30"
    />
    {/* Book 1 (VE) - Top Left */}
    <rect x="22" y="24" width="22" height="18" rx="2" fill="#FFFFFF" stroke="#A51C30" strokeWidth="1.2" />
    <text x="33" y="37" fill="#A51C30" fontSize="11" fontWeight="700" fontFamily="Georgia, serif" textAnchor="middle">VE</text>

    {/* Book 2 (RI) - Top Right */}
    <rect x="56" y="24" width="22" height="18" rx="2" fill="#FFFFFF" stroke="#A51C30" strokeWidth="1.2" />
    <text x="67" y="37" fill="#A51C30" fontSize="11" fontWeight="700" fontFamily="Georgia, serif" textAnchor="middle">RI</text>

    {/* Book 3 (TAS) - Bottom Center */}
    <rect x="39" y="56" width="22" height="18" rx="2" fill="#FFFFFF" stroke="#A51C30" strokeWidth="1.2" />
    <text x="50" y="69" fill="#A51C30" fontSize="9.5" fontWeight="700" fontFamily="Georgia, serif" textAnchor="middle">TAS</text>
  </svg>
);

// Official Harvard Logo as seen on my.harvard.edu navbar (using official SVG)
export const MyHarvardLogo = ({ onClick }) => (
  <div
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      cursor: onClick ? 'pointer' : 'default',
      userSelect: 'none'
    }}
  >
    <img
      src="/harvard_assets/portal/myh_logo_light.b2efcb510331.svg"
      alt="my.HARVARD"
      style={{ height: '24px', width: 'auto', display: 'block' }}
      onError={(e) => {
        // Fallback to inline SVG if image fails
        e.currentTarget.style.display = 'none';
      }}
    />
  </div>
);

// Harvard Official Footer Logo (using official SVG)
export const HarvardFooterLogo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
    <img
      src="/harvard_assets/portal/harvard_logo.47d12754523a.svg"
      alt="HARVARD UNIVERSITY"
      style={{ height: '44px', width: 'auto', display: 'block' }}
    />
  </div>
);

// HarvardKey Shield Logo (for login screen)
export const HarvardKeyLogo = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
    <HarvardShield size={38} />
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{
        color: '#A51C30',
        fontWeight: 700,
        fontSize: '1.35rem',
        letterSpacing: '0.08em',
        fontFamily: 'Georgia, serif'
      }}>
        HARVARD<span style={{ fontWeight: 400, color: '#4B5563' }}>KEY</span>
      </span>
    </div>
  </div>
);

// Official Harvard School Crest Shields with rounded-full background circle
export const SchoolShield = ({ code }) => {
  const codeLower = (code || '').toLowerCase();
  let imgName = 'fas.bbab1b349c64.png';
  if (codeLower.includes('gsd')) imgName = 'gsd.759dd1e10841.png';
  else if (codeLower.includes('hbsd')) imgName = 'hbsd.763536cf1ee5.png';
  else if (codeLower.includes('hbsm')) imgName = 'hbsm.763536cf1ee5.png';
  else if (codeLower.includes('hds')) imgName = 'hds.dbed672dbe52.png';
  else if (codeLower.includes('hgse')) imgName = 'hgse.ddc6d2bb73a3.png';
  else if (codeLower.includes('hks')) imgName = 'hks.3843eab38a04.png';
  else if (codeLower.includes('hls')) imgName = 'hls.66fc0238b423.png';
  else if (codeLower.includes('hms')) imgName = 'hms.07270303a2dc.png';

  return (
    <div style={{
      width: '56px',
      height: '56px',
      borderRadius: '50%',
      backgroundColor: '#f3f4f6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }}>
      <img
        src={`/harvard_assets/portal/${imgName}`}
        alt={`${code} Shield`}
        style={{
          width: '30px',
          height: 'auto',
          maxHeight: '36px',
          objectFit: 'contain',
          display: 'block'
        }}
      />
    </div>
  );
};

// SVG Icons matching Harvard Portal UI
export const IconSearch = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

// Exact Harvard 3 sliders icon next to ctrl + / (Advanced Search Toggler)
export const IconSliders = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="21" x2="14" y1="4" y2="4"></line>
    <line x1="10" x2="3" y1="4" y2="4"></line>
    <line x1="21" x2="12" y1="12" y2="12"></line>
    <line x1="8" x2="3" y1="12" y2="12"></line>
    <line x1="21" x2="16" y1="20" y2="20"></line>
    <line x1="12" x2="3" y1="20" y2="20"></line>
    <line x1="14" x2="14" y1="2" y2="6"></line>
    <line x1="8" x2="8" y1="10" y2="14"></line>
    <line x1="16" x2="16" y1="18" y2="22"></line>
  </svg>
);

export const IconLightbulb = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

export const IconGear = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

export const IconChevronRight = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6"></path>
  </svg>
);

export const IconChevronDown = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

// Authentic Slashed Shield for Non-Harvard Account Form
export const IconEyeOff = ({ size = 32, color = '#A41034' }) => (
  <svg width={size} height={size} viewBox="0 0 33 33" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M26.7669 19.1503C27.0305 18.2859 27.1653 17.3874 27.1669 16.4837V7.15033L17.1668 7.15039L13.8335 7.15033"></path>
    <path d="M3.1665 3.15033L29.8332 29.817"></path>
    <path d="M6.76683 6.75024L5.8335 7.15024V16.4836C5.8335 24.4836 16.5002 29.8169 16.5002 29.8169C19.3227 28.3273 21.8596 26.3501 23.9935 23.9769"></path>
  </svg>
);

// Authentic Opposing Transfer Arrows for Credit Conversion
export const IconTransfer = ({ size = 32, color = '#A41034' }) => (
  <svg width={size} height={size} viewBox="0 0 33 33" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.833 4.48364L27.1663 9.81698L21.833 15.1503"></path>
    <path d="M27.1663 9.81696H5.83301"></path>
    <path d="M11.1663 28.4836L5.83301 23.1503L11.1663 17.817"></path>
    <path d="M5.83301 23.1504H27.1663"></path>
  </svg>
);

// Authentic Calendar for Registration Dates
export const IconCalendar = ({ size = 30, color = '#A41034' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="4" rx="2"></rect>
    <path d="M16 2v4"></path>
    <path d="M3 10h18"></path>
    <path d="M8 2v4"></path>
    <path d="M17 14h-6"></path>
    <path d="M13 18H7"></path>
    <path d="M7 14h.01"></path>
    <path d="M17 18h.01"></path>
  </svg>
);

export const IconUser = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

export const IconExternalLink = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
);

export const IconMapPin = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

export const IconDatabase = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
  </svg>
);

export const IconBot = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2"></rect>
    <circle cx="12" cy="5" r="2"></circle>
    <path d="M12 7v4"></path>
    <line x1="8" y1="16" x2="8.01" y2="16"></line>
    <line x1="16" y1="16" x2="16.01" y2="16"></line>
  </svg>
);

export const IconBookOpen = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
  </svg>
);

export const IconLogOut = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
);

// Footer Icons matching Screenshot 3
export const IconBrowseKnowledge = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </svg>
);

export const IconEmailAt = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path>
  </svg>
);

export const IconSubmitTicket = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <circle cx="12" cy="12" r="4"></circle>
    <line x1="4.93" y1="4.93" x2="9.17" y2="9.17"></line>
    <line x1="14.83" y1="14.83" x2="19.07" y2="19.07"></line>
    <line x1="14.83" y1="9.17" x2="19.07" y2="4.93"></line>
    <line x1="4.93" y1="19.07" x2="9.17" y2="14.83"></line>
  </svg>
);
