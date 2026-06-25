import { useState, useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import styles from './ReceptionistLayout.module.css';
import { ReceptionistSidebar } from './ReceptionistSidebar';
import { MENU_ITEMS } from '../receptionist.schema';

export const ReceptionistLayout = () => {
    const { pathname } = useLocation();
    const [currentTime, setCurrentTime] = useState('');
    
    // 실시간 시각 위젯 구동 (1초 주기 업데이트 및 메모리 누수 방지 클린업 확보)
    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            setCurrentTime(`${year}.${month}.${day} ${hours}:${minutes}:${seconds}`);
        };
        updateTime();
        const timer = setInterval(updateTime, 1000);
        return () => {
            clearInterval(timer);
        };
    }, []);
    
    // URL 마지막 세그먼트를 추출하고 스키마에 정의된 메뉴 ID인지 검사하여 activeMenu 결정
    const lastPath = pathname.split('/').pop();
    const activeMenu = (lastPath && MENU_ITEMS.some((item) => item.id === lastPath)) 
        ? lastPath 
        : 'counter';
        
    const currentMenu = MENU_ITEMS.find((item) => item.id === activeMenu) || MENU_ITEMS[0];

    return (
        <div className={styles.dashboardContainer}>
            {/* Sidebar Column Component */}
            <ReceptionistSidebar activeMenu={activeMenu} />
            
            {/* Right Main Wrapper (Flex Column to stick Header to top) */}
            <div className={styles.mainWrapper}>
                {/* Top Block Header Bar */}
                <header className={styles.mainHeader}>
                    {/* Left: Menu Title */}
                    <div className={styles.headerLeft}>
                        <h1 className={styles.mainTitle}>
                            {currentMenu.label}
                        </h1>
                    </div>

                    {/* Right: Widgets (Time) */}
                    <div className={styles.headerRight}>
                        {/* Live Time Widget */}
                        <div className={styles.timeWidget}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={styles.widgetIcon}>
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span>{currentTime}</span>
                        </div>
                    </div>
                </header>
                
                {/* Scrollable Content Viewport */}
                <div className={styles.contentViewport}>
                    <Outlet /> {/* 중첩된 라우터 컴포넌트 출력 */}
                </div>
            </div>
        </div>
    );
};
