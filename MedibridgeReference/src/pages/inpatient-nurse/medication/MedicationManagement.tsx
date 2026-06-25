import styles from './MedicationManagement.module.css';

export const MedicationManagement = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                    <path d="m8.5 8.5 7 7" />
                </svg>
                <h2 className={styles.emptyTitle}>투약 관리</h2>
                <p className={styles.emptyText}>새로운 투약 관리 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
