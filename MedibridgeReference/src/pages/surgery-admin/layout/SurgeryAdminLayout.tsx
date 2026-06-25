import { useState } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import styles from './SurgeryAdminLayout.module.css';
import { SurgeryAdminSidebar } from './SurgeryAdminSidebar';
import { SURGERY_MENU_ITEMS, INITIAL_SURGERY_ORDERS, INITIAL_SURGERY_RESERVATIONS } from '../surgery.schema';
import type { SurgeryOrderData, SurgeryReservation } from '../surgery.schema';

export const SurgeryAdminLayout = () => {
    const { pathname } = useLocation();

    // 인메모리 공유 상태 정의 (localStorage 대체)
    const [surgeryOrders, setSurgeryOrders] = useState<SurgeryOrderData[]>(INITIAL_SURGERY_ORDERS);
    const [surgeryReservations, setSurgeryReservations] = useState<SurgeryReservation[]>(INITIAL_SURGERY_RESERVATIONS);

    // Active menu detection
    const lastPath = pathname.split('/').pop();
    const activeMenu = (lastPath && SURGERY_MENU_ITEMS.some((item) => item.id === lastPath))
        ? lastPath
        : lastPath === 'dashboard' ? 'surgery-order' : 'surgery-order';

    const currentMenu = SURGERY_MENU_ITEMS.find((item) => item.id === activeMenu) || SURGERY_MENU_ITEMS[0];

    return (
        <div className={styles.dashboardContainer}>
            {/* Surgery Admin Sidebar */}
            <SurgeryAdminSidebar activeMenu={activeMenu} />

            {/* Main Content Area */}
            <div className={styles.mainWrapper}>
                <header className={styles.mainHeader}>
                    <div className={styles.headerLeft}>
                        <h1 className={styles.mainTitle}>
                            {currentMenu.label}
                        </h1>
                    </div>

                    <div className={styles.headerRight}>
                        <button className={styles.surgeryBtn}>수술하기</button>
                    </div>
                </header>

                <div className={styles.contentViewport}>
                    <Outlet context={{
                        surgeryOrders,
                        setSurgeryOrders,
                        surgeryReservations,
                        setSurgeryReservations
                    }} />
                </div>
            </div>
        </div>
    );
};
