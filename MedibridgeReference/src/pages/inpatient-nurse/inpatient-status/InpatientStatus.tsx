import styles from './InpatientStatus.module.css';

export const InpatientStatus = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="M2 4v16" />
                    <path d="M2 11h18" />
                    <path d="M6 11V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <path d="M22 9v11" />
                </svg>
                <h2 className={styles.emptyTitle}>병실 현황</h2>
                <p className={styles.emptyText}>새로운 병실 현황 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
