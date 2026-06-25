import styles from './ShiftHandover.module.css';

export const ShiftHandover = () => {
    return (
        <div className={styles.container}>
            <div className={styles.emptyCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                    <path d="M17 1l4 4-4 4" />
                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                    <path d="M7 23l-4-4 4-4" />
                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
                <h2 className={styles.emptyTitle}>교대 인계</h2>
                <p className={styles.emptyText}>새로운 교대 인계 화면이 구현될 예정입니다.</p>
            </div>
        </div>
    );
};
