import { useState } from 'react';
import styles from './NoticeManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Modal } from '../../../components/Modal';
import { Select } from '../../../components/Select';
import { FormControl } from '../../../components/FormControl';
import { Textarea } from '../../../components/Textarea';

interface NoticeItem {
    id: number;
    title: string;
    content: string;
    type: '중요' | '일반';
    author: string;
    createdAt: string;
    views: number;
}

const INITIAL_NOTICE_ITEMS: NoticeItem[] = [
    { id: 1, title: '시스템 정기 점검 안내 (6/20 02:00~06:00)', content: '안녕하세요. MediBridge 관리자입니다. 시스템 안정을 위한 정기 점검이 예정되어 있습니다. 점검 시간 동안 사이트 접속이 일시 중단되오니 양해 부탁드립니다.', type: '중요', author: '관리자', createdAt: '2026.06.15', views: 42 },
    { id: 2, title: '개인정보처리방침 개정 사전 고지', content: '개인정보처리방침이 다음과 같이 변경됨을 알려드립니다. 개정 일자: 2026년 7월 1일. 주요 개정 사항은 제3자 정보 제공 동의 범위 구체화입니다.', type: '일반', author: '관리자', createdAt: '2026.06.12', views: 18 },
    { id: 3, title: '진료 예약 시스템 안정화 조치 완료', content: '예약 지연 및 중단 현상에 대한 복구 작업이 성공적으로 완료되었습니다. 이용에 불편을 드려 대단히 죄송합니다.', type: '일반', author: '관리자', createdAt: '2026.06.10', views: 25 },
    { id: 4, title: '하절기 냉방 장치 가동 및 실내 온도 유지 안내', content: '하절기 쾌적한 원내 환경 조성을 위해 에어컨 가동 기준을 공유합니다. 권장 실내 온도는 26도입니다.', type: '일반', author: '관리자', createdAt: '2026.06.08', views: 14 }
];

interface NoticeTableProps {
    filteredNotices: NoticeItem[];
    columns: Column<NoticeItem>[];
}

const NoticeTable: React.FC<NoticeTableProps> = ({ filteredNotices, columns }) => {
    return (
        <Table
            columns={columns}
            data={filteredNotices}
            size="md"
            color="blue"
            emptyMessage="등록된 공지사항이 없습니다."
        />
    );
};

export const NoticeManagement = () => {
    const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICE_ITEMS);
    const [selectedTab, setSelectedTab] = useState<'전체' | '중요' | '일반'>('전체');
    const [searchQuery, setSearchQuery] = useState('');

    // 모달 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit'>('register');
    const [editingId, setEditingId] = useState<number | null>(null);

    // 모달 폼 필드 상태
    const [formTitle, setFormTitle] = useState('');
    const [formType, setFormType] = useState<'중요' | '일반'>('일반');
    const [formContent, setFormContent] = useState('');

    // 신규 등록 모달 열기
    const handleOpenRegister = () => {
        setModalMode('register');
        setEditingId(null);
        setFormTitle('');
        setFormType('일반');
        setFormContent('');
        setIsModalOpen(true);
    };

    // 수정 모달 열기
    const handleOpenEdit = (notice: NoticeItem) => {
        setModalMode('edit');
        setEditingId(notice.id);
        setFormTitle(notice.title);
        setFormType(notice.type);
        setFormContent(notice.content);
        setIsModalOpen(true);
    };

    // 삭제 처리
    const handleDelete = (id: number) => {
        if (window.confirm('정말 이 공지사항을 삭제하시겠습니까?')) {
            setNotices(prev => prev.filter(notice => notice.id !== id));
            alert('공지사항이 삭제되었습니다.');
        }
    };

    // 폼 저장 핸들러
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formTitle.trim() || !formContent.trim()) {
            alert('필수 입력 정보를 모두 입력해 주십시오.');
            return;
        }

        const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

        if (modalMode === 'register') {
            const nextId = notices.length > 0 ? Math.max(...notices.map(n => n.id)) + 1 : 1;
            const newNotice: NoticeItem = {
                id: nextId,
                title: formTitle.trim(),
                content: formContent.trim(),
                type: formType,
                author: '관리자',
                createdAt: todayStr,
                views: 0
            };
            setNotices(prev => [newNotice, ...prev]);
            alert('공지사항이 정상적으로 등록되었습니다.');
        } else {
            // 수정 모드
            if (editingId === null) return;
            setNotices(prev => prev.map(notice => {
                if (notice.id === editingId) {
                    return {
                        ...notice,
                        title: formTitle.trim(),
                        content: formContent.trim(),
                        type: formType
                    };
                }
                return notice;
            }));
            alert('공지사항 정보가 수정되었습니다.');
        }

        setIsModalOpen(false);
    };

    // 필터링 및 검색
    const filteredNotices = notices.filter(notice => {
        const matchesTab = selectedTab === '전체' || notice.type === selectedTab;
        const matchesSearch = searchQuery.trim() === '' ||
            notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            notice.content.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    const columns = [
        {
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: NoticeItem, idx: number) => <span>{idx + 1}</span>
        },
        {
            header: '구분',
            key: 'type',
            width: '6%',
            align: 'center' as const,
            render: (row: NoticeItem) => {
                const badgeClass = row.type === '중요' ? styles.badgeImportant : styles.badgeNormal;
                return <span className={`${styles.badge} ${badgeClass}`}>{row.type}</span>;
            }
        },
        {
            header: '제목',
            key: 'title',
            width: '64%',
            render: (row: NoticeItem) => <span className={styles.noticeTitle} onClick={() => handleOpenEdit(row)}>{row.title}</span>
        },
        {
            header: '작성자',
            key: 'author',
            width: '8%',
            align: 'center' as const,
            render: (row: NoticeItem) => <span>{row.author}</span>
        },
        {
            header: '작성일',
            key: 'createdAt',
            width: '11%',
            align: 'center' as const,
            render: (row: NoticeItem) => <span>{row.createdAt}</span>
        },
        {
            header: '조회수',
            key: 'views',
            width: '6%',
            align: 'center' as const,
            render: (row: NoticeItem) => <span>{row.views}</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.mainCard}>
                {/* 상단 컨트롤 영역 */}
                <div className={styles.filterSection}>
                    <div className={styles.filterRow}>
                        <div className={styles.inputWrapper}>
                            <Input
                                type="text"
                                size="sm"
                                placeholder="제목 또는 내용 검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                        <circle cx="11" cy="11" r="8"/>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                    </svg>
                                }
                                color="blue"
                            />
                        </div>
                        <Button
                            type="button"
                            color="blue"
                            size="sm"
                            onClick={handleOpenRegister}
                        >
                            + 공지 등록
                        </Button>
                    </div>
                </div>

                {/* 중요도 구분 탭 */}
                <div className={styles.tabContainer}>
                    <Tabs activeTab={selectedTab} onChange={(val) => {
                        setSelectedTab(val as '전체' | '중요' | '일반');
                    }} color="blue">
                        <Tabs.List>
                            {(['전체', '중요', '일반'] as const).map((tab) => (
                                <Tabs.Tab key={tab} value={tab}>
                                    {tab}
                                </Tabs.Tab>
                            ))}
                        </Tabs.List>
                    </Tabs>
                </div>

                {/* 공지사항 목록 테이블 */}
                <div className={styles.tableSection}>
                    <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="blue">
                        <Tabs.Panel value="전체">
                            <NoticeTable filteredNotices={filteredNotices} columns={columns} />
                        </Tabs.Panel>
                        <Tabs.Panel value="중요">
                            <NoticeTable filteredNotices={filteredNotices} columns={columns} />
                        </Tabs.Panel>
                        <Tabs.Panel value="일반">
                            <NoticeTable filteredNotices={filteredNotices} columns={columns} />
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </div>

            {/* 신규 등록/수정 모달 */}
            {isModalOpen && (
                <Modal onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <Modal.Title>
                            {modalMode === 'register' ? '공지사항 등록' : '공지사항 수정'}
                        </Modal.Title>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <form onSubmit={handleSave} className={styles.formContainer}>
                            <FormGroup size="md">
                                <FormRow columns={2}>
                                    <FormControl label="구분" required>
                                        <Select
                                            value={formType}
                                            onChange={(e) => setFormType(e.target.value as '중요' | '일반')}
                                            required
                                            size="md"
                                            color="blue"
                                        >
                                            <option value="일반">일반</option>
                                            <option value="중요">중요</option>
                                        </Select>
                                    </FormControl>
                                    <FormControl label="작성자">
                                        <Input
                                            type="text"
                                            value="관리자"
                                            readOnly
                                            disabled
                                            size="md"
                                            color="blue"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="공지 제목" required>
                                        <Input
                                            type="text"
                                            value={formTitle}
                                            onChange={(e) => setFormTitle(e.target.value)}
                                            placeholder="공지사항 제목을 입력하세요"
                                            required
                                            size="md"
                                            color="blue"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="상세 내용" required>
                                        <Textarea
                                            value={formContent}
                                            onChange={(e) => setFormContent(e.target.value)}
                                            placeholder="공지사항 내용을 입력하세요"
                                            required
                                            size="md"
                                            color="blue"
                                            rows={8}
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            <div className={styles.modalActionRow}>
                                {modalMode === 'edit' && (
                                    <Button
                                        type="button"
                                        color="red"
                                        variant="outline"
                                        size="md"
                                        onClick={() => {
                                            if (editingId !== null) {
                                                handleDelete(editingId);
                                                setIsModalOpen(false);
                                            }
                                        }}
                                        style={{ flex: 1 }}
                                    >
                                        삭제
                                    </Button>
                                )}
                                <Button
                                    type="submit"
                                    color="blue"
                                    size="md"
                                    style={{ flex: modalMode === 'edit' ? 2 : 1 }}
                                    fullWidth={modalMode !== 'edit'}
                                >
                                    저장
                                </Button>
                            </div>
                        </form>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
