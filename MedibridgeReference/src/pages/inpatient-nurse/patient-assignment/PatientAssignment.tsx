import styles from './PatientAssignment.module.css';

export const PatientAssignment = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <polyline points="16 11 18 13 22 9" />
                </svg>
                <h2 className={styles.emptyTitle}>환자 배정</h2>
                <p className={styles.emptyText}>새로운 환자 배정 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
