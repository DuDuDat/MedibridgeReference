import { useState } from 'react';
import styles from './TestItemManagement.module.css';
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

interface TestItem {
    code: string;
    name: string;
    type: '혈액' | '요' | '체액';
    unit: string;
    minNormal: string | number;
    maxNormal: string | number;
    price: number; // 수가 (단가)
    insuranceType: '급여' | '비급여';
}

const INITIAL_TEST_ITEMS: TestItem[] = [
    { code: 'WBC', name: 'WBC (백혈구 수)', type: '혈액', unit: 'x10^3/μL', minNormal: 4.0, maxNormal: 10.0, price: 12000, insuranceType: '급여' },
    { code: 'RBC', name: 'RBC (적혈구 수)', type: '혈액', unit: 'x10^6/μL', minNormal: 4.0, maxNormal: 5.6, price: 11000, insuranceType: '급여' },
    { code: 'Hb', name: 'Hb (헤모글로빈)', type: '혈액', unit: 'g/dL', minNormal: 12.0, maxNormal: 17.5, price: 8000, insuranceType: '급여' },
    { code: 'PLT', name: 'PLT (혈소판 수)', type: '혈액', unit: 'x10^3/μL', minNormal: 150, maxNormal: 450, price: 10000, insuranceType: '급여' },
    { code: 'pH', name: 'pH (요산도)', type: '요', unit: '', minNormal: 5.0, maxNormal: 8.0, price: 3000, insuranceType: '급여' },
    { code: 'SG', name: 'SG (요비중)', type: '요', unit: '', minNormal: 1.005, maxNormal: 1.030, price: 3500, insuranceType: '급여' },
    { code: 'Protein', name: 'Protein (단백뇨)', type: '요', unit: 'g/L', minNormal: 0.00, maxNormal: 0.15, price: 4000, insuranceType: '급여' },
    { code: 'CSF_Pres', name: 'CSF Pressure (뇌척수압)', type: '체액', unit: 'mmH2O', minNormal: 70, maxNormal: 180, price: 45000, insuranceType: '비급여' },
    { code: 'CSF_WBC', name: 'CSF WBC Count', type: '체액', unit: '/μL', minNormal: 0, maxNormal: 5, price: 20000, insuranceType: '비급여' },
    { code: 'CSF_Prot', name: 'CSF Protein', type: '체액', unit: 'mg/dL', minNormal: 15, maxNormal: 45, price: 25000, insuranceType: '비급여' }
];

const renderUnit = (unit: string) => {
    if (!unit) return '-';
    const match = unit.match(/(.*)\^(\d+)(.*)/);
    if (match) {
        return (
            <>
                {match[1]}
                <sup>{match[2]}</sup>
                {match[3]}
            </>
        );
    }
    return <>{unit}</>;
};

interface TestItemTableProps {
    filteredItems: TestItem[];
    columns: Column<TestItem>[];
    handleOpenView: (item: TestItem) => void;
}

const TestItemTable: React.FC<TestItemTableProps> = ({
    filteredItems,
    columns,
    handleOpenView,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredItems}
            size="md"
            color="amber"
            emptyMessage="등록된 검사 항목이 없습니다."
            onRowClick={(row) => handleOpenView(row as TestItem)}
        />
    );
};

export const TestItemManagement = () => {
    const [testItems, setTestItems] = useState<TestItem[]>(INITIAL_TEST_ITEMS);
    const [selectedTab, setSelectedTab] = useState<'전체' | '혈액' | '요' | '체액'>('전체');
    const [searchQuery, setSearchQuery] = useState('');

    // 모달 등록/수정/조회 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit' | 'view'>('register');
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);
    
    // 모달 폼 상태
    const [formCode, setFormCode] = useState('');
    const [formName, setFormName] = useState('');
    const [formType, setFormType] = useState<'혈액' | '요' | '체액'>('혈액');
    const [formUnit, setFormUnit] = useState('');
    const [formMinNormal, setFormMinNormal] = useState('');
    const [formMaxNormal, setFormMaxNormal] = useState('');
    const [formPrice, setFormPrice] = useState('');
    const [formInsuranceType, setFormInsuranceType] = useState<'급여' | '비급여'>('급여');

    // 등록 모달 열기
    const handleOpenRegister = () => {
        setModalMode('register');
        setFormCode('');
        setFormName('');
        setFormType('혈액');
        setFormUnit('');
        setFormMinNormal('');
        setFormMaxNormal('');
        setFormPrice('');
        setFormInsuranceType('급여');
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // 상세 조회 모달 열기
    const handleOpenView = (item: TestItem) => {
        setModalMode('view');
        setFormCode(item.code);
        setFormName(item.name);
        setFormType(item.type);
        setFormUnit(item.unit);
        setFormMinNormal(String(item.minNormal));
        setFormMaxNormal(String(item.maxNormal));
        setFormPrice(String(item.price));
        setFormInsuranceType(item.insuranceType || '급여');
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
        if (window.confirm(`정말 ${code} 검사 항목을 삭제하시겠습니까?`)) {
            setTestItems(prev => prev.filter(item => item.code !== code));
            alert('검사 항목이 성공적으로 삭제되었습니다.');
            setIsModalOpen(false);
        }
    };

    // 폼 저장
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formCode || !formName || !formMinNormal || !formMaxNormal || !formPrice || !formInsuranceType) {
            alert('필수 정보를 모두 입력해 주십시오.');
            return;
        }

        const numericPrice = Number(formPrice);
        if (isNaN(numericPrice) || numericPrice < 0) {
            alert('올바른 수가(금액)를 입력해 주십시오.');
            return;
        }

        if (modalMode === 'register') {
            // 코드 중복 검사
            if (testItems.some(item => item.code.toUpperCase() === formCode.toUpperCase())) {
                alert('이미 등록된 항목 코드입니다.');
                return;
            }

            const newItem: TestItem = {
                code: formCode.trim().toUpperCase(),
                name: formName,
                type: formType,
                unit: formUnit,
                minNormal: Number(formMinNormal),
                maxNormal: Number(formMaxNormal),
                price: numericPrice,
                insuranceType: formInsuranceType
            };

            setTestItems(prev => [...prev, newItem]);
            alert('새로운 검사 항목이 정상적으로 등록되었습니다.');
        } else {
            // 수정 모드
            setTestItems(prev => prev.map(item => {
                if (item.code === formCode) {
                    return {
                        ...item,
                        name: formName,
                        type: formType,
                        unit: formUnit,
                        minNormal: Number(formMinNormal),
                        maxNormal: Number(formMaxNormal),
                        price: numericPrice,
                        insuranceType: formInsuranceType
                    };
                }
                return item;
            }));
            alert('검사 항목 정보가 정상적으로 수정되었습니다.');
        }

        setIsModalOpen(false);
    };

    // 필터링 및 검색 연산
    const filteredItems = testItems.filter(item => {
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
            width: '8%',
            render: (row: TestItem) => <span className={styles.itemCode}>{row.code}</span>
        },
        {
            header: '검사 항목명',
            key: 'name',
            width: '20%',
            render: (row: TestItem) => <span className={styles.itemName}>{row.name}</span>
        },
        {
            header: '구분',
            key: 'type',
            width: '8%',
            align: 'left' as const,
            render: (row: TestItem) => {
                let dotClass = '';
                if (row.type === '혈액') dotClass = styles.dotBlood;
                else if (row.type === '요') dotClass = styles.dotUrine;
                else if (row.type === '체액') dotClass = styles.dotFluid;
                return (
                    <div className={styles.typeCell}>
                        <span className={`${styles.statusDot} ${dotClass}`} />
                        <span>{row.type}</span>
                    </div>
                );
            }
        },
        {
            header: '최소 정상치',
            key: 'minNormal',
            width: '8%',
            align: 'center' as const,
            render: (row: TestItem) => <span>{row.minNormal}</span>
        },
        {
            header: '최대 정상치',
            key: 'maxNormal',
            width: '8%',
            align: 'center' as const,
            render: (row: TestItem) => <span>{row.maxNormal}</span>
        },
        {
            header: '단위',
            key: 'unit',
            width: '8%',
            align: 'center' as const,
            render: (row: TestItem) => <span className={styles.testUnit}>{renderUnit(row.unit)}</span>
        },
        {
            header: '수가',
            key: 'price',
            width: '10%',
            align: 'right' as const,
            render: (row: TestItem) => <span className={styles.priceCell}>{row.price.toLocaleString()} 원</span>
        },
        {
            header: '급여 여부',
            key: 'insuranceType',
            width: '10%',
            align: 'center' as const,
            render: (row: TestItem) => <span>{row.insuranceType}</span>
        },
        {
            header: '자기부담금',
            key: 'selfPaid',
            width: '10%',
            align: 'right' as const,
            render: (row: TestItem) => {
                const selfPrice = row.insuranceType === '급여' ? Math.round(row.price * 0.2) : row.price;
                return <span className={styles.priceCell}>{selfPrice.toLocaleString()} 원</span>;
            }
        },
        {
            header: '공단부담금',
            key: 'nhisPaid',
            width: '10%',
            align: 'right' as const,
            render: (row: TestItem) => {
                const nhisPrice = row.insuranceType === '급여' ? Math.round(row.price * 0.8) : 0;
                return <span className={styles.priceCell}>{nhisPrice.toLocaleString()} 원</span>;
            }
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
                                placeholder="검사명 또는 코드 검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                        <circle cx="11" cy="11" r="8"/>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                    </svg>
                                }
                                color="amber"
                            />
                        </div>
                        <Button
                            type="button"
                            color="amber"
                            size="sm"
                            onClick={handleOpenRegister}
                        >
                            + 검사 등록
                        </Button>
                    </div>
                </div>

                {/* 탭 */}
                <div className={styles.tabContainer}>
                    <Tabs activeTab={selectedTab} onChange={(val) => {
                        setSelectedTab(val as '전체' | '혈액' | '요' | '체액');
                    }} color="amber">
                        <Tabs.List>
                            {['전체', '혈액', '요', '체액'].map((tab) => (
                                <Tabs.Tab key={tab} value={tab}>
                                    {tab}
                                </Tabs.Tab>
                            ))}
                        </Tabs.List>
                    </Tabs>
                </div>

                {/* 테이블 */}
                <div className={styles.tableSection}>
                    <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="amber">
                        <Tabs.Panel value="전체">
                            <TestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="혈액">
                            <TestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="요">
                            <TestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="체액">
                            <TestItemTable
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
                <Modal width="450px" onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <Modal.Title>
                            {modalMode === 'register' && '신규 검사 항목 등록'}
                            {modalMode === 'edit' && '검사 항목 수정'}
                            {modalMode === 'view' && '검사 항목 상세 정보'}
                        </Modal.Title>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <form onSubmit={handleSave} className={styles.formContainer}>
                            <FormGroup size="md">
                                <FormRow columns={2}>
                                    <FormControl label="검체 구분" required>
                                        <Select
                                            value={formType}
                                            onChange={(e) => setFormType(e.target.value as '혈액' | '요' | '체액')}
                                            required
                                            size="md"
                                            color="amber"
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="혈액">혈액</option>
                                            <option value="요">요</option>
                                            <option value="체액">체액</option>
                                        </Select>
                                    </FormControl>
                                    <FormControl label="약칭 / 코드" required>
                                        <Input
                                            type="text"
                                            value={formCode}
                                            onChange={(e) => setFormCode(e.target.value)}
                                            placeholder="예: WBC"
                                            disabled={modalMode === 'edit' || modalMode === 'view'}
                                            required
                                            size="md"
                                            color="amber"
                                        />
                                    </FormControl>
                                </FormRow>
                                
                                <FormRow columns={1}>
                                    <FormControl label="검사 항목명" required>
                                        <Input
                                            type="text"
                                            value={formName}
                                            onChange={(e) => setFormName(e.target.value)}
                                            placeholder="예: WBC (백혈구 수)"
                                            required
                                            size="md"
                                            color="amber"
                                            readOnly={modalMode === 'view'}
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2}>
                                    <FormControl label="최소 정상치" required>
                                        <Input
                                            type={modalMode === 'view' ? 'text' : 'number'}
                                            step="any"
                                            value={formMinNormal}
                                            onChange={(e) => setFormMinNormal(e.target.value)}
                                            placeholder="최소치"
                                            required
                                            size="md"
                                            color="amber"
                                            readOnly={modalMode === 'view'}
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                    <FormControl label="최대 정상치" required>
                                        <Input
                                            type={modalMode === 'view' ? 'text' : 'number'}
                                            step="any"
                                            value={formMaxNormal}
                                            onChange={(e) => setFormMaxNormal(e.target.value)}
                                            placeholder="최대치"
                                            required
                                            size="md"
                                            color="amber"
                                            readOnly={modalMode === 'view'}
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="단위">
                                        <Input
                                            type="text"
                                            value={formUnit}
                                            onChange={(e) => setFormUnit(e.target.value)}
                                            placeholder="예: x10^3/μL"
                                            size="md"
                                            color="amber"
                                            readOnly={modalMode === 'view'}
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
                                            size="md"
                                            color="amber"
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
                                            placeholder="예: 12000"
                                            required
                                            size="md"
                                            color="amber"
                                            readOnly={modalMode === 'view'}
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2}>
                                    <FormControl label="자기부담금 (원)">
                                        <Input
                                            type="text"
                                            value={(() => {
                                                const priceNum = parseInt(formPrice) || 0;
                                                const selfPrice = formInsuranceType === '급여' ? Math.round(priceNum * 0.2) : priceNum;
                                                return selfPrice.toLocaleString();
                                            })()}
                                            size="md"
                                            color="amber"
                                            readOnly
                                            disabled
                                        />
                                    </FormControl>
                                    <FormControl label="공단부담금 (원)">
                                        <Input
                                            type="text"
                                            value={(() => {
                                                const priceNum = parseInt(formPrice) || 0;
                                                const nhisPrice = formInsuranceType === '급여' ? Math.round(priceNum * 0.8) : 0;
                                                return nhisPrice.toLocaleString();
                                            })()}
                                            size="md"
                                            color="amber"
                                            readOnly
                                            disabled
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            {/* 액션 버튼 영역 */}
                            <div className={styles.modalActionRow}>
                                {modalMode === 'view' ? (
                                    <Button 
                                        type="button" 
                                        color="amber" 
                                        size="md" 
                                        onClick={(e) => handleOpenEdit(e)}
                                        fullWidth
                                    >
                                        수정하기
                                    </Button>
                                ) : (
                                    <Button 
                                        type="submit" 
                                        color="amber" 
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
