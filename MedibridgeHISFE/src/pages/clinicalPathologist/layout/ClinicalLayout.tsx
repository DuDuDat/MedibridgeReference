import { useEffect, useState } from "react"
import { Outlet, useLocation } from "react-router-dom";
import { CLINICAL_MENU_ITEMS } from "../clinical.schema";
import { ClinicalSidebar } from './ClinicalSidebar';
import styles from './clinical.module.css';

export const ClinicalLayout =()=>{
    //현재 시각 문자열 상태 (1초마다갱신)
    const [currentTime, setCurrentTime] = useState('');

    //현재 url 경로 가져온다 
    //예: 'clinical-pathologist/specimen-order -> pathname'
    const { pathname } = useLocation();

    //컴포넌트 마운트 시 시계 시작, 언마운트할떄 정리 ...

    useEffect (() =>{
        const updateTime = () =>{
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1 ).padStart(2, '0');
            const day = String(now.getDate()).padStart(2,'0');
            const hours = String(now.getHours()).padStart(2,'0');
            const minutes =String(now.getMinutes()).padStart(2,'0');
            const seconds = String(now.getSeconds()).padStart(2,'0');
            setCurrentTime(`${year}.${month}.${day}.${hours}.${minutes}.${seconds}`);
        };
        updateTime();
        const timer =setInterval(updateTime,1000) //1초마다 실행 -> 화면상단 시간표시 ... 
        
        return () => clearInterval(timer);       //언마운트시 제거 

    },[]);

    //url 마지막 세그먼트 추출 
    //예 :'/clinical-pathologist/specimen-order' -> 'specimen-order'
    const lastPath = pathname.split('/').pop();

    // lastPath가 메뉴 목록에 있다면  그걸 활성메뉴로, 없으면 기본값
    const activeMenu = 
        lastPath && CLINICAL_MENU_ITEMS.some((item) => item.id ===lastPath) ? lastPath : 'specimen-order'; // 기본진입매뉴 
   
   //활성메뉴 객체 전체를 찾아서 헤더 타이틀에 쓸 label 꺼냄 
    const currentMenu = CLINICAL_MENU_ITEMS.find((item) => item.id === activeMenu) || CLINICAL_MENU_ITEMS[0];
    
    return (
        <div className={styles.dashboardContainer}>
            {/* 사이드바 */}
            <ClinicalSidebar activeMenu={activeMenu} />

            {/* 오른쪽 메인영역  */}
            <div className={styles.mainWrapper}>
                {/* 헤더 */}
                <header className={styles.mainHeader}>
                    <div className={styles.headerLeft}>
                        {/*현재 메뉴 이름 표시  */}
                        <h1 className={styles.mainTitle}>{currentMenu.label}</h1>
                    </div>
                    <div className={styles.timeWidget}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            strokeWidth="2.5" className={styles.widgetIcon}>
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points ="12 6 12 12 16 14" />    
                        </svg>
                        <span>{currentTime}</span>
                    </div>
                </header>

                {/* 자식 라우트 렌더링  */}
                {/* SpecimenOrder, ResultList, TestItemManagement 가 여기 끼임 */}
                <div className = {styles.contentViewport}>
                    <Outlet />
                </div>


            </div>

        </div>


    )

}