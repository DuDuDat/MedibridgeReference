import React, { useState } from 'react';
import styles from './TherapyItemManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Modal } from '../../../components/Modal';
import { Select } from '../../../components/Select';
import { FormControl } from '../../../components/FormControl';

export interface TherapyItem {
    code: string;
    name: string;
    type: '일반치료' | '견인치료';
    insuranceType: '급여' | '비급여';
    price: number;
    durationMinutes: number;
}

const INITIAL_THERAPY_ITEMS: TherapyItem[] = [
    { code: 'P001', name: '온습포 (Hot Pack)', type: '일반치료', insuranceType: '급여', price: 8000, durationMinutes: 15 },
    { code: 'P003', name: '간섭파전류치료 (ICT)', type: '일반치료', insuranceType: '급여', price: 12000, durationMinutes: 20 },
    { code: 'P004', name: '경피신경자극치료 (TENS)', type: '일반치료', insuranceType: '급여', price: 11000, durationMinutes: 20 },
    { code: 'P007', name: '견인치료 (Neck Traction)', type: '견인치료', insuranceType: '급여', price: 15000, durationMinutes: 20 },
    { code: 'P008', name: '견인치료 (Spine Traction)', type: '견인치료', insuranceType: '급여', price: 18000, durationMinutes: 20 }
];

interface TherapyItemTableProps {
    filteredItems: TherapyItem[];
    columns: any[];
    handleOpenView: (item: TherapyItem) => void;
}

const TherapyItemTable: React.FC<TherapyItemTableProps> = ({
    filteredItems,
    columns,
    handleOpenView,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredItems}
            size="md"
            color="green"
            emptyMessage="등록된 치료 항목이 없습니다."
            onRowClick={(row) => handleOpenView(row as TherapyItem)}
        />
    );
};

export const TherapyItemManagement = () => {
    const [therapyItems, setTherapyItems] = useState<TherapyItem[]>(INITIAL_THERAPY_ITEMS);
    const [selectedTab, setSelectedTab] = useState<'전체' | '일반치료' | '견인치료'>('전체');
    const [searchQuery, setSearchQuery] = useState('');

    // 모달 등록/수정/조회 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit' | 'view'>('register');
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);

    // 모달 폼 상태
    const [formCode, setFormCode] = useState('');
    const [formName, setFormName] = useState('');
    const [formType, setFormType] = useState<'일반치료' | '견인치료'>('일반치료');
    const [formInsuranceType, setFormInsuranceType] = useState<'급여' | '비급여'>('급여');
    const [formPrice, setFormPrice] = useState('');
    const [formDuration, setFormDuration] = useState('');

    // 등록 모달 열기
    const handleOpenRegister = () => {
        setModalMode('register');
        setFormCode('');
        setFormName('');
        setFormType('일반치료');
        setFormInsuranceType('급여');
        setFormPrice('');
        setFormDuration('15');
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // 상세 조회 모달 열기
    const handleOpenView = (item: TherapyItem) => {
        setModalMode('view');
        setFormCode(item.code);
        setFormName(item.name);
        setFormType(item.type);
        setFormInsuranceType(item.insuranceType);
        setFormPrice(String(item.price));
        setFormDuration(String(item.durationMinutes));
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // 상세 모달에서 수정 모드로 전환
    const handleOpenEdit = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setModalMode('edit');
        setIsDeleteToggled(false);
    };

    // 삭제 실행
    const handleDelete = (code: string) => {
        if (window.confirm(`정말 ${code} 치료 항목을 삭제하시겠습니까?`)) {
            setTherapyItems(prev => prev.filter(item => item.code !== code));
            alert('치료 항목이 성공적으로 삭제되었습니다.');
            setIsModalOpen(false);
        }
    };

    // 폼 저장
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formCode || !formName || !formType || !formInsuranceType || !formPrice || !formDuration) {
            alert('필수 정보를 모두 입력해 주십시오.');
            return;
        }

        const numericPrice = Number(formPrice);
        if (isNaN(numericPrice) || numericPrice < 0) {
            alert('올바른 수가(금액)를 입력해 주십시오.');
            return;
        }

        const numericDuration = Number(formDuration);
        if (isNaN(numericDuration) || numericDuration <= 0) {
            alert('올바른 소요 시간(분)을 입력해 주십시오.');
            return;
        }

        if (modalMode === 'register') {
            // 코드 중복 검사
            if (therapyItems.some(item => item.code.toUpperCase() === formCode.toUpperCase())) {
                alert('이미 등록된 항목 코드입니다.');
                return;
            }

            const newItem: TherapyItem = {
                code: formCode.trim().toUpperCase(),
                name: formName,
                type: formType,
                insuranceType: formInsuranceType,
                price: numericPrice,
                durationMinutes: numericDuration
            };

            setTherapyItems(prev => [...prev, newItem]);
            alert('새로운 치료 항목이 정상적으로 등록되었습니다.');
        } else {
            // 수정 모드
            setTherapyItems(prev => prev.map(item => {
                if (item.code === formCode) {
                    return {
                        ...item,
                        name: formName,
                        type: formType,
                        insuranceType: formInsuranceType,
                        price: numericPrice,
                        durationMinutes: numericDuration
                    };
                }
                return item;
            }));
            alert('치료 항목 정보가 정상적으로 수정되었습니다.');
        }

        setIsModalOpen(false);
    };

    // 필터링 및 검색 연산
    const filteredItems = therapyItems.filter(item => {
        const matchesTab = selectedTab === '전체' || item.type === selectedTab;
        const matchesSearch = searchQuery.trim() === '' || 
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.code.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    const columns = [
        {
            header: '항목 코드',
            key: 'code',
            width: '15%',
            render: (row: TherapyItem) => <span className={styles.itemCode}>{row.code}</span>
        },
        {
            header: '치료 항목명',
            key: 'name',
            width: '30%',
            render: (row: TherapyItem) => <span className={styles.itemName}>{row.name}</span>
        },
        {
            header: '치료 구분',
            key: 'type',
            width: '15%',
            align: 'center' as const,
            render: (row: TherapyItem) => <span>{row.type}</span>
        },
        {
            header: '소요 시간',
            key: 'durationMinutes',
            width: '10%',
            align: 'center' as const,
            render: (row: TherapyItem) => <span>{row.durationMinutes ? `${row.durationMinutes}분` : '-'}</span>
        },
        {
            header: '급여 여부',
            key: 'insuranceType',
            width: '15%',
            align: 'center' as const,
            render: (row: TherapyItem) => <span>{row.insuranceType}</span>
        },
        {
            header: '수가',
            key: 'price',
            width: '15%',
            align: 'right' as const,
            render: (row: TherapyItem) => <span className={styles.priceCell}>{row.price.toLocaleString()} 원</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.mainCard}>
                {/* 검색 및 등록 한 줄 레이아웃 */}
                <div className={styles.filterSection}>
                    <div className={styles.filterRow}>
                        <div className={styles.inputWrapper}>
                            <Input
                                type="text"
                                size="sm"
                                placeholder="치료명 또는 코드 검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                        <circle cx="11" cy="11" r="8"/>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                    </svg>
                                }
                                color="green"
                            />
                        </div>
                        <Button
                            type="button"
                            color="green"
                            size="sm"
                            onClick={handleOpenRegister}
                        >
                            + 치료 등록
                        </Button>
                    </div>
                </div>

                {/* 탭 */}
                <div className={styles.tabContainer}>
                    <Tabs activeTab={selectedTab} onChange={(val) => {
                        setSelectedTab(val as '전체' | '일반치료' | '견인치료');
                    }} color="green">
                        <Tabs.List>
                            {['전체', '일반치료', '견인치료'].map((tab) => (
                                <Tabs.Tab key={tab} value={tab}>
                                    {tab}
                                </Tabs.Tab>
                            ))}
                        </Tabs.List>
                    </Tabs>
                </div>

                {/* 테이블 */}
                <div className={styles.tableSection}>
                    <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="green">
                        <Tabs.Panel value="전체">
                            <TherapyItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="일반치료">
                            <TherapyItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="견인치료">
                            <TherapyItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </div>

            {/* 신규 등록/수정 모달 */}
            {isModalOpen && (
                <Modal onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <Modal.Title>
                            {modalMode === 'register' && '신규 치료 항목 등록'}
                            {modalMode === 'edit' && '치료 항목 수정'}
                            {modalMode === 'view' && '치료 항목 상세 정보'}
                        </Modal.Title>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <form onSubmit={handleSave} className={styles.formContainer}>
                            <FormGroup size="md">
                                <FormRow columns={2}>
                                    <FormControl label="치료 구분" required>
                                        <Select
                                            value={formType}
                                            onChange={(e) => setFormType(e.target.value as '일반치료' | '견인치료')}
                                            required
                                            size="sm"
                                            color="green"
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="일반치료">일반치료</option>
                                            <option value="견인치료">견인치료</option>
                                        </Select>
                                    </FormControl>
                                    <FormControl label="치료 코드" required>
                                        <Input
                                            type="text"
                                            value={formCode}
                                            onChange={(e) => setFormCode(e.target.value)}
                                            placeholder="예: P009"
                                            disabled={modalMode === 'edit' || modalMode === 'view'}
                                            required
                                            size="sm"
                                            color="green"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="치료 항목명" required>
                                        <Input
                                            type="text"
                                            value={formName}
                                            onChange={(e) => setFormName(e.target.value)}
                                            placeholder="예: 온습포 (Hot Pack)"
                                            required
                                            size="sm"
                                            color="green"
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="소요 시간 (분)" required>
                                        <Input
                                            type="number"
                                            value={formDuration}
                                            onChange={(e) => setFormDuration(e.target.value)}
                                            placeholder="예: 30"
                                            required
                                            size="sm"
                                            color="green"
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2}>
                                    <FormControl label="급여 여부" required>
                                        <Select
                                            value={formInsuranceType}
                                            onChange={(e) => setFormInsuranceType(e.target.value as '급여' | '비급여')}
                                            required
                                            size="sm"
                                            color="green"
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="급여">급여</option>
                                            <option value="비급여">비급여</option>
                                        </Select>
                                    </FormControl>
                                    <FormControl label="수가 (원)" required>
                                        <Input
                                            type="number"
                                            value={formPrice}
                                            onChange={(e) => setFormPrice(e.target.value)}
                                            placeholder="예: 25000"
                                            required
                                            size="sm"
                                            color="green"
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            {/* 액션 버튼 영역 */}
                            <div className={styles.modalActionRow}>
                                {modalMode === 'view' ? (
                                    <Button 
                                        type="button" 
                                        color="green" 
                                        size="md" 
                                        onClick={handleOpenEdit}
                                        fullWidth
                                    >
                                        수정하기
                                    </Button>
                                ) : (
                                    <Button 
                                        type="submit" 
                                        color="green" 
                                        size="md"
                                        fullWidth
                                    >
                                        저장
                                    </Button>
                                )}
                            </div>

                            {/* 고급 설정 영역: 수정하기 버튼 아래 배치 */}
                            {modalMode !== 'register' && (
                                <>
                                    <div className={styles.advancedToggleContainer}>
                                        <span 
                                            className={styles.advancedToggleBtn}
                                            onClick={() => setIsDeleteToggled(!isDeleteToggled)}
                                        >
                                            {isDeleteToggled ? '고급 설정 숨기기' : '고급 설정'}
                                        </span>
                                    </div>

                                    {/* 토글 시 삭제 영역 활성화 */}
                                    {isDeleteToggled && (
                                        <div className={styles.deleteWarningArea}>
                                            <Button
                                                type="button"
                                                color="red"
                                                size="sm"
                                                onClick={() => handleDelete(formCode)}
                                                fullWidth
                                            >
                                                삭제하기
                                            </Button>
                                        </div>
                                    )}
                                </>
                            )}
                        </form>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
