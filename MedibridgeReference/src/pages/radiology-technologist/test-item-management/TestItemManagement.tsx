import { useState } from 'react';
import styles from './TestItemManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Modal } from '../../../components/Modal';
import { Select } from '../../../components/Select';
import { FormControl } from '../../../components/FormControl';

export interface RadiologyTestItem {
    code: string;
    name: string;
    equipment: 'X-ray' | 'CT' | 'MRI' | '초음파';
    bodyPart: string;
    price: number;
    insuranceType: '급여' | '비급여';
}

const INITIAL_TEST_ITEMS: RadiologyTestItem[] = [
    { code: 'R001', name: '흉부 단순 촬영 (Chest PA)', equipment: 'X-ray', bodyPart: '흉부', price: 22000, insuranceType: '급여' },
    { code: 'R002', name: '요추 단순 촬영 (L-Spine AP/Lat)', equipment: 'X-ray', bodyPart: '척추', price: 25000, insuranceType: '급여' },
    { code: 'R003', name: '뇌 컴퓨터단층촬영 (Brain CT)', equipment: 'CT', bodyPart: '머리', price: 80000, insuranceType: '급여' },
    { code: 'R004', name: '복부 컴퓨터단층촬영 (Abdomen CT)', equipment: 'CT', bodyPart: '복부', price: 95000, insuranceType: '급여' },
    { code: 'R005', name: '뇌 자기공명영상 (Brain MRI)', equipment: 'MRI', bodyPart: '머리', price: 280000, insuranceType: '비급여' },
    { code: 'R006', name: '요추 자기공명영상 (L-Spine MRI)', equipment: 'MRI', bodyPart: '척추', price: 300000, insuranceType: '비급여' },
    { code: 'R007', name: '상복부 초음파 (Upper Abdomen US)', equipment: '초음파', bodyPart: '복부', price: 55000, insuranceType: '급여' },
    { code: 'R008', name: '갑상선 초음파 (Thyroid US)', equipment: '초음파', bodyPart: '목', price: 45000, insuranceType: '급여' }
];

interface RadiologyTestItemTableProps {
    filteredItems: RadiologyTestItem[];
    columns: any[];
    handleOpenView: (item: RadiologyTestItem) => void;
}

const RadiologyTestItemTable: React.FC<RadiologyTestItemTableProps> = ({
    filteredItems,
    columns,
    handleOpenView,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredItems}
            size="md"
            color="indigo"
            emptyMessage="등록된 검사 항목이 없습니다."
            onRowClick={(row) => handleOpenView(row as RadiologyTestItem)}
        />
    );
};

export const TestItemManagement = () => {
    const [testItems, setTestItems] = useState<RadiologyTestItem[]>(INITIAL_TEST_ITEMS);
    const [selectedTab, setSelectedTab] = useState<'전체' | 'X-ray' | 'CT' | 'MRI' | '초음파'>('전체');
    const [searchQuery, setSearchQuery] = useState('');

    // 모달 등록/수정/조회 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit' | 'view'>('register');
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);
    
    // 모달 폼 상태
    const [formCode, setFormCode] = useState('');
    const [formName, setFormName] = useState('');
    const [formEquipment, setFormEquipment] = useState<'X-ray' | 'CT' | 'MRI' | '초음파'>('X-ray');
    const [formBodyPart, setFormBodyPart] = useState('');
    const [formPrice, setFormPrice] = useState('');
    const [formInsuranceType, setFormInsuranceType] = useState<'급여' | '비급여'>('급여');

    // 등록 모달 열기
    const handleOpenRegister = () => {
        setModalMode('register');
        setFormCode('');
        setFormName('');
        setFormEquipment('X-ray');
        setFormBodyPart('흉부');
        setFormPrice('');
        setFormInsuranceType('급여');
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // 상세 조회 모달 열기
    const handleOpenView = (item: RadiologyTestItem) => {
        setModalMode('view');
        setFormCode(item.code);
        setFormName(item.name);
        setFormEquipment(item.equipment);
        setFormBodyPart(item.bodyPart);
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

        if (!formCode || !formName || !formEquipment || !formBodyPart || !formPrice || !formInsuranceType) {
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

            const newItem: RadiologyTestItem = {
                code: formCode.trim().toUpperCase(),
                name: formName,
                equipment: formEquipment,
                bodyPart: formBodyPart,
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
                        equipment: formEquipment,
                        bodyPart: formBodyPart,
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
        const matchesTab = selectedTab === '전체' || item.equipment === selectedTab;
        const matchesSearch = searchQuery.trim() === '' || 
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.code.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    const columns = [
        {
            header: '항목 코드',
            key: 'code',
            width: '10%',
            render: (row: RadiologyTestItem) => <span className={styles.itemCode}>{row.code}</span>
        },
        {
            header: '검사 항목명',
            key: 'name',
            width: '25%',
            render: (row: RadiologyTestItem) => <span className={styles.itemName}>{row.name}</span>
        },
        {
            header: '장비',
            key: 'equipment',
            width: '10%',
            align: 'center' as const,
            render: (row: RadiologyTestItem) => <span>{row.equipment}</span>
        },
        {
            header: '부위',
            key: 'bodyPart',
            width: '10%',
            align: 'center' as const,
            render: (row: RadiologyTestItem) => <span>{row.bodyPart}</span>
        },
        {
            header: '수가',
            key: 'price',
            width: '15%',
            align: 'right' as const,
            render: (row: RadiologyTestItem) => <span className={styles.priceCell}>{row.price.toLocaleString()} 원</span>
        },
        {
            header: '급여 여부',
            key: 'insuranceType',
            width: '10%',
            align: 'center' as const,
            render: (row: RadiologyTestItem) => <span>{row.insuranceType}</span>
        },
        {
            header: '자기부담금',
            key: 'selfPaid',
            width: '10%',
            align: 'right' as const,
            render: (row: RadiologyTestItem) => {
                const selfPrice = row.insuranceType === '급여' ? Math.round(row.price * 0.2) : row.price;
                return <span className={styles.priceCell}>{selfPrice.toLocaleString()} 원</span>;
            }
        },
        {
            header: '공단부담금',
            key: 'nhisPaid',
            width: '10%',
            align: 'right' as const,
            render: (row: RadiologyTestItem) => {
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
                                color="indigo"
                            />
                        </div>
                        <Button
                            type="button"
                            color="indigo"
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
                        setSelectedTab(val as '전체' | 'X-ray' | 'CT' | 'MRI' | '초음파');
                    }} color="violet">
                        <Tabs.List>
                            {['전체', 'X-ray', 'CT', 'MRI', '초음파'].map((tab) => (
                                <Tabs.Tab key={tab} value={tab}>
                                    {tab}
                                </Tabs.Tab>
                            ))}
                        </Tabs.List>
                    </Tabs>
                </div>

                {/* 테이블 */}
                <div className={styles.tableSection}>
                    <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="violet">
                        <Tabs.Panel value="전체">
                            <RadiologyTestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="X-ray">
                            <RadiologyTestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="CT">
                            <RadiologyTestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="MRI">
                            <RadiologyTestItemTable
                                filteredItems={filteredItems}
                                columns={columns}
                                handleOpenView={handleOpenView}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="초음파">
                            <RadiologyTestItemTable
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
                                <FormRow columns={1}>
                                    <FormControl label="장비 구분" required>
                                        <Select
                                            value={formEquipment}
                                            onChange={(e) => setFormEquipment(e.target.value as 'X-ray' | 'CT' | 'MRI' | '초음파')}
                                            required
                                            size="md"
                                            color="indigo"
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="X-ray">X-ray</option>
                                            <option value="CT">CT</option>
                                            <option value="MRI">MRI</option>
                                            <option value="초음파">초음파</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="약칭 / 코드" required>
                                        <Input
                                            type="text"
                                            value={formCode}
                                            onChange={(e) => setFormCode(e.target.value)}
                                            placeholder="예: R009"
                                            disabled={modalMode === 'edit' || modalMode === 'view'}
                                            required
                                            size="md"
                                            color="indigo"
                                        />
                                    </FormControl>
                                </FormRow>
                                
                                <FormRow columns={2}>
                                    <FormControl label="검사 항목명" required>
                                        <Input
                                            type="text"
                                            value={formName}
                                            onChange={(e) => setFormName(e.target.value)}
                                            placeholder="예: 복부 초음파"
                                            required
                                            size="md"
                                            color="indigo"
                                            readOnly={modalMode === 'view'}
                                            disabled={modalMode === 'view'}
                                        />
                                    </FormControl>
                                    <FormControl label="부위" required>
                                        <Select
                                            value={formBodyPart}
                                            onChange={(e) => setFormBodyPart(e.target.value)}
                                            required
                                            size="md"
                                            color="indigo"
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="흉부">흉부</option>
                                            <option value="척추">척추</option>
                                            <option value="머리">머리</option>
                                            <option value="복부">복부</option>
                                            <option value="목">목</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2}>
                                    <FormControl label="급여 여부" required>
                                        <Select
                                            value={formInsuranceType}
                                            onChange={(e) => setFormInsuranceType(e.target.value as '급여' | '비급여')}
                                            required
                                            size="md"
                                            color="indigo"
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
                                            placeholder="예: 55000"
                                            required
                                            size="md"
                                            color="indigo"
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
                                            color="indigo"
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
                                            color="indigo"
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
                                        color="indigo" 
                                        size="md" 
                                        onClick={(e) => handleOpenEdit(e)}
                                        fullWidth
                                    >
                                        수정하기
                                    </Button>
                                ) : (
                                    <Button 
                                        type="submit" 
                                        color="indigo" 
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
