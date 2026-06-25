import { useState } from "react";
import { RADIOLOGY_MENU_ITEMS } from "../radiology-technologist.schema";
import  type { RadiologyMenuIconType } from "../radiology-technologist.schema";
import { Link } from "react-router-dom";
import styles from './radiologySidebar.module.css';

// 사이드바 메뉴에 해당하는 아이콘 선택
const RadiologyIcon = ({ type }: { type: RadiologyMenuIconType }) => {

    switch (type) {
        case 'chart':
            return (
                 <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    <line x1="9" y1="10" x2="15" y2="10" />
                    <line x1="9" y1="14" x2="15" y2="14" />
                    <line x1="9" y1="18" x2="15" y2="18" />
                </svg>
            );
        case 'clock':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                </svg>
            );
        case 'photo':
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
            );
        case 'item':
            return (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                </svg>
            );
        default:
            return null;
    }
};

// 사이드바 props 설정
interface RadiologySidebarProps {
    activeMenu : string;
}

// 사이드바
export const RadiologySidebar = ({ activeMenu } : RadiologySidebarProps) => {

    // 사이드바 접기/펼치기 (기본값 펼친 상태)
    const [isCollapsed, setIsCollapsed] = useState(false);
    // 접힌 상태에서 호버 툴팁 (접힌상태에서 마우스를 호버하면 이름을 보여줌)
    const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

    return (
        // 사이드바
        <aside className={styles.sidebar} style={{width : isCollapsed ? '72px' : '240px'}}>
            {/* 사이드바 헤더 시작 */}
            <div className={`${styles.sidebarHeader} ${isCollapsed ? styles.sidebarHeaderCollapsed : ''}`}>
                {/* 사이드바 로고 영역 시작*/}
                <div className={`${styles.logoArea} ${isCollapsed ? styles.logoAreaCollapsed : ''}`}>
                    <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="4" width="16" height="16" rx="2" />
                        <path d="M12 9v6M9 12h6" />
                    </svg>
                    <h1 className={styles.logoText}>
                        Medi<span>Radiology</span>
                    </h1>
                </div>
                {/* 사이드바 로고 영역 끝*/}
                <button
                    type="button"
                    className={`${styles.toggleBtn} ${isCollapsed ? styles.toggleBtnCollapsed : ''}`}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? "사이드바 펼치기" : "사이드바 접기"}
                >
                    {isCollapsed ? (
                        <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    ) : (
                        <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    )}
                </button>
            </div>
            
            {/* 사이드바 헤더 끝 */}

            {/* nav 영역 시작 */}
            <nav className={`${styles.menuContainer} ${isCollapsed ? styles.menuContainerCollapsed : ''}`}>
                {RADIOLOGY_MENU_ITEMS.map((item) => {
                    // activeMenu와 Radiology menu item의 아이디가 동일하면 활성화
                    const isActive = activeMenu === item.id;
                    return (
                        <div
                            key={item.id}
                            className={styles.menuWrapper}
                            onMouseEnter={() => isCollapsed && setActiveTooltip(item.id)}
                            onMouseLeave={() => setActiveTooltip(null)}
                        >
                            <Link
                                to={item.path}
                                className={`${styles.menuLink} ${isActive ? styles.menuLinkActive : ''}`}
                            >
                            <span className={`${styles.iconWrapper} ${isActive ? styles.iconWrapperActive : ''}`}>
                                <RadiologyIcon type={item.icon} />
                            </span>
                            {!isCollapsed && (
                                <span className={styles.linkLabel}>
                                    {item.label}
                                </span>
                            )}
                            </Link>

                            {/* 사이드바 닫힌 상태일 때 호버 툴팁 */}
                            {isCollapsed && activeTooltip === item.id && (
                                <div className={styles.tooltip}>
                                    {item.label}
                                    <div className={styles.tooltipArrow}></div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </nav>
            {/* nav 영역 끝 */}
            {/* 사이드바 footer 시작 */}
            <div className={styles.sidebarFooter}>
                <div
                className={styles.menuWrapper}
                    onMouseEnter={() => isCollapsed && setActiveTooltip('logout')}
                    onMouseLeave={() => setActiveTooltip(null)}
                >
                   <Link 
                        to="/"
                        className={`${styles.menuLink} ${styles.logoutBtn}`}
                   >
                   <div className={`${styles.iconWrapper} ${isCollapsed ? styles.iconWrapperCollapsed : ''} ${styles.logoutIcon}`}>
                     <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                     </svg>
                   </div>
                   {/* 사이드바가 펼쳐진 상태 */}
                   {!isCollapsed && (
                        <span className={styles.linkLabel}>
                            로그아웃
                        </span>
                   )}
                   </Link> 
                    {/* 사이드바가 접힌 상태 */}
                    {isCollapsed && activeTooltip === 'logout' && (
                        <div className={styles.tooltip}>
                            로그아웃
                            <div className={styles.tooltipArrow} />
                        </div>
                    )}

                </div>
            </div>
            {/* 사이드바 footer 끝 */}
        </aside>
    )

}