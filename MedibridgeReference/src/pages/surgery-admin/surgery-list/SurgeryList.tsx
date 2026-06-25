import styles from './SurgeryList.module.css';

export const SurgeryList = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                    <line x1="9" y1="10" x2="15" y2="10" />
                    <line x1="9" y1="14" x2="15" y2="14" />
                    <line x1="9" y1="18" x2="15" y2="18" />
                </svg>
                <h2 className={styles.emptyTitle}>수술 목록</h2>
                <p className={styles.emptyText}>새로운 수술 목록 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
