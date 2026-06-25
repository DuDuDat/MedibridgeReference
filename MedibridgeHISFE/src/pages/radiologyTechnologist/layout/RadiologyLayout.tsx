import { Outlet, useLocation } from "react-router-dom";
import { RADIOLOGY_MENU_ITEMS } from "../radiology-technologist.schema";
import styles from './radiology.module.css';
import { RadiologySidebar } from "./RadiologySidebar";

export const RadiologyLayout = () => {
    // 현재 URL 경로 읽기 - 지금 URL로 어떤 메뉴인지 판별을 위해서
    const {pathname} = useLocation();

    const lastPath = pathname.split('/').pop();
    const activeMenu = (lastPath && RADIOLOGY_MENU_ITEMS.some((item) => item.id === lastPath))
    ? lastPath
    : 'patients';

    // 현재 활성화된 메뉴와 아이디가 동일하거나 방사선사 페이지로 바로 접속한 경우에는 items의 0번째 배열 값을 가져옴
    const currentMenu = RADIOLOGY_MENU_ITEMS.find((item) => item.id === activeMenu) || RADIOLOGY_MENU_ITEMS[0];

    return (
        <div className={styles.dashboardContainer}>
            {/* Radiology 사이드바 */}
            <RadiologySidebar activeMenu={activeMenu} />

            {/* 메인 영역 시작*/}
            <div className={styles.mainWrapper}>
                <header className={styles.mainHeader}>
                    {/* 헤더 왼쪽 영역 */}
                    <div className={styles.headerLeft}>
                        <h1 className={styles.mainTitle}>
                            {currentMenu.label}
                        </h1>
                    </div>

                    {/* 헤더 오른쪽 영역 */}
                    <div className={styles.headerRight}>
                        <button className={styles.scanBtn}>촬영하기</button>
                    </div>
                </header>
                
                <div className={styles.contentViewport}> 
                    <Outlet />
                </div>
            </div>
            {/* 메인 영역 끝*/}
        </div>
    )


}