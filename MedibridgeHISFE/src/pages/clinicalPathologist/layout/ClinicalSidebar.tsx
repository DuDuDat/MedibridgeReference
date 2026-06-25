import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './clinicalSidebar.module.css';
import type { ClinicalMenuIconType } from '../clinical.schema';
import { CLINICAL_MENU_ITEMS } from '../clinical.schema';

const ClinicalMenuIcon = ({ type }: { type: ClinicalMenuIconType}) =>{

    switch (type) {
        case 'specimen-order':
            //비커/플라스크 아이콘 
            return( 
                <svg viewBox="0 0 24 24 " strokeWidth="2"
                 strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 3h6" />
                    <path d="M10 3v6l-5.6 11.2C3.8 21.4 4.8 22 6 22h12c1.2 0 2.2-.6 1.6-1.8L14 9V3" />
                </svg>
            );
        case 'result-list':
            // 클립보드 아이콘
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round"
                    fill="none" stroke="currentColor">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
            );
        case 'test-item-management':
            // 리스트 아이콘
            return (
                <svg viewBox="0 0 24 24" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round"
                    fill="none" stroke="currentColor">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
            );
        default:
            return null; // 해당하는 케이스 없으면 아무것도 안그림    

    }
}

    interface ClinicalSidebarProps {
        activeMenu : string;
    }

    export const ClinicalSidebar = ({ activeMenu }: ClinicalSidebarProps) =>{
        //사이드바 접힘/펼침 
        
        const [isCollapsed, setIsCollapsed] = useState(false);

        //접힌 상태에서 어떤 메뉴에 툴팁 보여주는가?
        const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

        return (
            <aside
                className={styles.sidebar}
                style={{width: isCollapsed ? '72px' : '240px'}} //접히면 72px 펼치면 240px
                >

            {/* 헤더 (로고+ 접기버튼) */}
            <div className={`${styles.sidebarHeader} ${isCollapsed ? styles.sidebarHeaderCollapsed : ''}`}>

                {/* 로고영역 - 접히면 opacity 0으로 숨긴다 */}
                <div className={`${styles.logoArea} ${isCollapsed ? styles.logoAreaCollapsed : ''}`}>
                    <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5">
                         <path d ="M9 3h6"/>
                         <path d="M10 3v6l-5.6 11.2C3.8 21.4 4.8 22 6 22h12c1.2 0 2.2-.6 1.6-1.8L14 9V3" />
                    </svg>
                    <h1 className={styles.logoText}>
                        Medi<span>Clin</span> {/* span에 amber 색상 적용  */}
                    </h1>
                </div>

                {/* 접기/펼치기 버튼 */}
                <button 
                    type ="button"
                    className={`${styles.toggleBtn} ${isCollapsed ? styles.toggleBtnCollapsed : ''}`}
                    onClick={()=> setIsCollapsed(!isCollapsed)}
                    >
                        {isCollapsed ? (
                            //접힌상태 -> 오른쪽화살표
                            <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2.5">
                                <polyline points="9 18 15 12 9 6" />
                            </svg> 
                        ) : (
                            //펼친상태 - > 왼쪽화살표 
                            <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2.5">
                                <polyline points="15 18 9 12 15 6" />    
                            </svg>
                        )}
                    </button>
            </div>

                {/* 메뉴목록 */}
            
            <nav className={`${styles.menuContainer} ${isCollapsed ? styles.menuContainerCollapsed : ''}`}>
                {CLINICAL_MENU_ITEMS.map((item) =>{
                    const isActive = activeMenu === item.id //현재메뉴면 true
                    return (
                        <div    
                            key={item.id}
                            className={styles.menuWrapper}
                            onMouseEnter={() => isCollapsed && setActiveTooltip(item.id)}
                            onMouseLeave={() => setActiveTooltip(null)}
                            >
                                <Link
                                    to = {item.path}
                                   className={`${styles.menuLink} ${isActive ? styles.menuLinkActive : ''} ${isCollapsed ? styles.menuLinkCollapsed : ''}`}
                                    >
                                    <span className={` ${styles.iconWrapper} ${isActive ? styles.iconWrapperActive : ''}`}>
                                        <ClinicalMenuIcon type ={item.icon} />
                                    </span>

                                    {/* 접혔을 떄 텍스트 숨김 .... */}
                                    {!isCollapsed && (
                                        <span className={styles.linkLabel}>{item.label}</span>
                                    )}
                                    </Link>

                                    {/* 접힌 상태에서 호버시 툴팁  */}
                                    {isCollapsed && activeTooltip === item.id && (
                                        <div className={styles.tooltip}>
                                            {item.label}
                                            <div className={styles.tooltipArrow} />
                                            </div>
                                    )}
                            </div>
                    );
                })}
            </nav>

                {/* 로그아웃  */}
                <div className={styles.sidebarFooter}>
                    <div 
                        className={styles.menuWrapper}
                        onMouseEnter={() => isCollapsed && setActiveTooltip('logout')}
                        onMouseLeave={() => setActiveTooltip(null)}
                        >
                            <Link to="/" className={`${styles.menuLink} ${styles.logoutBtn}`}>
                                <div className={`${styles.iconWrapper} ${styles.logoutIcon}`}>
                                    <svg viewBox='0 0 24 24' strokeWidth="2">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                </div>
                                {!isCollapsed && (
                                    <span className={styles.linkLabel}>로그아웃</span>
                                )}
                            </Link>

                                {isCollapsed && activeTooltip ==='logout' && (
                                    <div className={styles.tooltip}>
                                        로그아웃
                                        <div className={styles.tooltipArrow} />
                                        </div>
                                )}
                        </div>
                </div>
            </aside>
        );  
    };


