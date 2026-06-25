import styles from './SurgeryHistory.module.css';

export const SurgeryHistory = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <polyline points="3 3 3 8 8 8" />
                    <line x1="12" y1="7" x2="12" y2="12" />
                    <line x1="12" y1="12" x2="16" y2="14" />
                </svg>
                <h2 className={styles.emptyTitle}>수술 이력</h2>
                <p className={styles.emptyText}>새로운 수술 이력 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
