import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './ReceptionistSidebar.module.css';
import type { MenuIconType } from '../receptionist.schema';
import { MENU_ITEMS } from '../receptionist.schema';

const MenuIcon = ({ type }: { type: MenuIconType }) => {
    switch (type) {
        case 'reservation-add-change':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                    <line x1="12" y1="14" x2="12" y2="18" />
                    <line x1="10" y1="16" x2="14" y2="16" />
                </svg>
            );
        case 'reservation-search':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                    <line x1="8" y1="14" x2="8.01" y2="14" />
                    <line x1="12" y1="14" x2="12.01" y2="14" />
                    <line x1="16" y1="14" x2="16.01" y2="14" />
                    <line x1="8" y1="18" x2="8.01" y2="18" />
                    <line x1="12" y1="18" x2="12.01" y2="18" />
                    <line x1="16" y1="18" x2="16.01" y2="18" />
                </svg>
            );
        case 'counter':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
            );
        case 'patient-document':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <polyline points="9 15 11 17 15 13" />
                </svg>
            );
        case 'hospitalization-procedure':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 4v16" />
                    <path d="M2 11h18" />
                    <path d="M6 11V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <path d="M22 9v11" />
                </svg>
            );
        case 'leave-procedure':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {/* 극도로 단순화된 L자형 침대 실루엣 */}
                    <path d="M2 17V7M2 12h15v5" />
                    {/* 우측 상단 상승 화살표 */}
                    <path d="M14 7l6-6" />
                    <polyline points="15 1 20 1 20 6" />
                </svg>
            );
        case 'inpatient-status':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M9 9h6" />
                    <path d="M9 13h6" />
                    <path d="M9 17h4" />
                </svg>
            );
        default:
            return null;
    }
};

interface ReceptionistSidebarProps {
    activeMenu: string;
}

export const ReceptionistSidebar = ({ activeMenu }: ReceptionistSidebarProps) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

    return (
        <aside className={styles.sidebar} style={{ width: isCollapsed ? '72px' : '240px' }}>
            <div className={`${styles.sidebarHeader} ${isCollapsed ? styles.sidebarHeaderCollapsed : ''}`}>
                <div className={`${styles.logoArea} ${isCollapsed ? styles.logoAreaCollapsed : ''}`}>
                    {/* Hospital Logo Icon */}
                    <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 18a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2H2v-2Z" />
                        <path d="M20 16a8 8 0 1 0-16 0" />
                        <path d="M12 4v4" />
                        <path d="M10 4h4" />
                    </svg>
                    <h1 className={styles.logoText}>
                        Medi<span>Bridge</span>
                    </h1>
                </div>
                <button 
                    type="button" 
                    className={`${styles.toggleBtn} ${isCollapsed ? styles.toggleBtnCollapsed : ''}`}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? "사이드바 펼치기" : "사이드바 접기"}
                >
                    {isCollapsed ? (
                        /* Arrow Right */
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    ) : (
                        /* Arrow Left */
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    )}
                </button>
            </div>
            
            <ul className={`${styles.menuList} ${isCollapsed ? styles.menuListCollapsed : ''}`}>
                {MENU_ITEMS.map((item) => (
                    <li 
                        key={item.id} 
                        className={styles.menuItemWrapper}
                        onMouseEnter={() => isCollapsed && setActiveTooltip(item.id)}
                        onMouseLeave={() => setActiveTooltip(null)}
                    >
                        <Link
                            to={`/receptionist/${item.id}`}
                            className={`${styles.menuItem} ${activeMenu === item.id ? styles.menuItemActive : ''}`}
                        >
                            <div className={`${styles.menuIcon} ${isCollapsed ? styles.menuIconCollapsed : ''}`}>
                                <MenuIcon type={item.iconType} />
                            </div>
                            <span className={`${styles.menuText} ${isCollapsed ? styles.menuTextCollapsed : ''}`}>
                                {item.label}
                            </span>
                        </Link>
                        
                        {/* React-driven dynamic tooltip */}
                        {activeTooltip === item.id && (
                            <div className={`${styles.tooltip} ${styles.tooltipActive}`}>
                                <div className={styles.tooltipArrow} />
                                {item.label}
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            {/* Sidebar Footer (Logout Area) */}
            <div className={styles.sidebarFooter}>
                <div 
                    className={styles.menuItemWrapper}
                    onMouseEnter={() => isCollapsed && setActiveTooltip('logout')}
                    onMouseLeave={() => setActiveTooltip(null)}
                >
                    <Link
                        to="/"
                        className={`${styles.menuItem} ${styles.logoutBtn}`}
                    >
                        <div className={`${styles.menuIcon} ${isCollapsed ? styles.menuIconCollapsed : ''} ${styles.logoutIcon}`}>
                            <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </div>
                        <span className={`${styles.menuText} ${isCollapsed ? styles.menuTextCollapsed : ''}`}>
                             로그아웃
                        </span>
                    </Link>
                    
                    {/* React-driven dynamic tooltip */}
                    {activeTooltip === 'logout' && (
                        <div className={`${styles.tooltip} ${styles.tooltipActive}`}>
                            <div className={styles.tooltipArrow} />
                            로그아웃
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};
