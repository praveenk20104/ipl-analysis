/* Hand-drawn cricket icons (original artwork) */
const S = ({ children, className = 'size-5', ...p }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden {...p}>{children}</svg>
export const BatIcon = (p) => <S {...p}><path d="M14.5 9.5 20 4" /><path d="M5.2 18.8c-1.3-1.3-1.1-3.4.3-4.6l7.4-6.4 3.3 3.3-6.4 7.4c-1.2 1.4-3.3 1.6-4.6.3Z" /><circle cx="5" cy="5.5" r="2" /></S>
export const BallIcon = (p) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M7.5 5c2.6 3.8 2.6 10.2 0 14M16.5 5c-2.6 3.8-2.6 10.2 0 14" strokeDasharray="1.4 1.8" /></S>
export const StumpsIcon = (p) => <S {...p}><path d="M7 7v13M12 7v13M17 7v13" /><path d="M6.5 5.5h5M12.5 5.5h5" /></S>
export const GlovesIcon = (p) => <S {...p}><path d="M7 21v-4l-2.5-4.5a1.6 1.6 0 0 1 2.8-1.6L8.5 13V5a1.5 1.5 0 0 1 3 0v6V4a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v9c0 3-2 6-5 6H7Z" /></S>
export const TrophyIcon = (p) => <S {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M8.5 20h7M9.5 17h5" /></S>
export const AllRoundIcon = (p) => <S {...p}><path d="M13.5 10.5 19 5" /><path d="M5.6 17.9c-1-1-.9-2.7.2-3.7l6-5.2 2.7 2.7-5.2 6c-1 1.1-2.7 1.2-3.7.2Z" /><circle cx="17.5" cy="17.5" r="3" /></S>
export const RoleIcon = ({ role, ...p }) => role === 'Bowler' ? <BallIcon {...p} /> : role === 'Wicketkeeper' ? <GlovesIcon {...p} /> : role === 'All-rounder' ? <AllRoundIcon {...p} /> : <BatIcon {...p} />
