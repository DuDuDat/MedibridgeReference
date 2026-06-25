import { useState } from 'react';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Dropdown } from '../../../components/Dropdown';
import { Modal } from '../../../components/Modal';
import { Select } from '../../../components/Select';
import { FormControl } from '../../../components/FormControl';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import styles from './MedicineRegistration.module.css';

interface Medicine {
    id: string;
    name: string;
    spec: string;
    unit: string;
    price: number;
    fee: number; // 수가 (단가와 별개인 의료 급여/비급여 처방 가격)
    insuranceType: '급여' | '비급여';
    inHospital: '원내' | '원외';
    manufacturer: string;
    route: '경구' | '주사(정맥)' | '주사(근육)' | '주사(피하)' | '외용' | '흡입';
}

const MOCK_MEDICINES: Medicine[] = [
    { id: 'MED-0001', name: '타이레놀정 500mg', spec: '500mg', unit: '정', price: 50, fee: 60, insuranceType: '급여', inHospital: '원외', manufacturer: '한국존슨앤드존슨', route: '경구' },
    { id: 'MED-0002', name: '아모디핀정 5mg', spec: '5mg', unit: '정', price: 350, fee: 380, insuranceType: '급여', inHospital: '원외', manufacturer: '한미약품', route: '경구' },
    { id: 'MED-0003', name: '트라마돌주사액 50mg', spec: '50mg', unit: '앰플', price: 1200, fee: 1350, insuranceType: '급여', inHospital: '원내', manufacturer: '제일약품', route: '주사(정맥)' },
    { id: 'MED-0004', name: '클레빅스정 75mg', spec: '75mg', unit: '정', price: 920, fee: 990, insuranceType: '급여', inHospital: '원외', manufacturer: '대웅제약', route: '경구' },
    { id: 'MED-0005', name: '라니티딘정 150mg', spec: '150mg', unit: '정', price: 150, fee: 180, insuranceType: '급여', inHospital: '원외', manufacturer: '일동제약', route: '경구' },
    { id: 'MED-0006', name: '아스피린프로텍트정 100mg', spec: '100mg', unit: '정', price: 85, fee: 95, insuranceType: '급여', inHospital: '원외', manufacturer: '바이엘코리아', route: '경구' },
    { id: 'MED-0007', name: '베타딘세정액 7.5%', spec: '7.5g', unit: '병', price: 4500, fee: 4900, insuranceType: '비급여', inHospital: '원내', manufacturer: '한국먼디파마', route: '외용' }
];

export const MedicineRegistration = () => {
    const [medicines, setMedicines] = useState<Medicine[]>(MOCK_MEDICINES);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRoute, setSelectedRoute] = useState<'all' | '경구' | '주사(정맥)' | '주사(근육)' | '주사(피하)' | '외용' | '흡입'>('all');

    // 약품 등록/수정 모달 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit' | 'view'>('register');
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);

    // 약품 모달 폼 상태
    const [formId, setFormId] = useState('');
    const [formName, setFormName] = useState('');
    const [formManufacturer, setFormManufacturer] = useState('');
    const [formSpec, setFormSpec] = useState('');
    const [formUnit, setFormUnit] = useState('정');
    const [formPrice, setFormPrice] = useState('');
    const [formFee, setFormFee] = useState('');
    const [formRoute, setFormRoute] = useState<'경구' | '주사(정맥)' | '주사(근육)' | '주사(피하)' | '외용' | '흡입'>('경구');
    const [formInsuranceType, setFormInsuranceType] = useState<'급여' | '비급여'>('급여');
    const [formInHospital, setFormInHospital] = useState<'원내' | '원외'>('원외');

    // 등록 모달 열기
    const handleOpenRegister = () => {
        setModalMode('register');
        setFormId('');
        setFormName('');
        setFormManufacturer('');
        setFormSpec('');
        setFormUnit('정');
        setFormPrice('');
        setFormFee('');
        setFormRoute('경구');
        setFormInsuranceType('급여');
        setFormInHospital('원외');
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // 상세 조회 모달 열기
    const handleOpenView = (medicine: Medicine) => {
        setModalMode('view');
        setFormId(medicine.id);
        setFormName(medicine.name);
        setFormManufacturer(medicine.manufacturer);
        setFormSpec(medicine.spec);
        setFormUnit(medicine.unit);
        setFormPrice(String(medicine.price));
        setFormFee(String(medicine.fee));
        setFormRoute(medicine.route);
        setFormInsuranceType(medicine.insuranceType || '급여');
        setFormInHospital(medicine.inHospital || '원외');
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
    const handleDelete = (id: string) => {
        if (window.confirm(`정말 ${id} 약품을 삭제하시겠습니까?`)) {
            setMedicines(prev => prev.filter(med => med.id !== id));
            alert('약품이 성공적으로 삭제되었습니다.');
            setIsModalOpen(false);
        }
    };

    // 약품 등록/수정 제출 핸들러
    const handleSubmitForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formId || !formName || !formManufacturer || !formSpec || !formUnit || !formPrice || !formFee || !formInsuranceType || !formInHospital) {
            alert('모든 필수 정보를 입력해 주십시오.');
            return;
        }

        const numericPrice = Number(formPrice);
        const numericFee = Number(formFee);

        if (isNaN(numericPrice) || numericPrice < 0 || isNaN(numericFee) || numericFee < 0) {
            alert('올바른 금액을 입력해 주십시오.');
            return;
        }

        if (modalMode === 'register') {
            // 약품 코드 중복 검사
            if (medicines.some(med => med.id.toLowerCase() === formId.trim().toLowerCase())) {
                alert('이미 존재하는 약품 코드입니다. 다른 코드를 입력해 주십시오.');
                return;
            }
            
            const newMedicine: Medicine = {
                id: formId.trim(),
                name: formName,
                manufacturer: formManufacturer,
                spec: formSpec,
                unit: formUnit,
                price: numericPrice,
                fee: numericFee,
                route: formRoute,
                insuranceType: formInsuranceType,
                inHospital: formInHospital
            };

            setMedicines(prev => [...prev, newMedicine]);
            alert(`${formName} 약품이 성공적으로 등록되었습니다.`);
        } else {
            // 수정 모드
            setMedicines(prev => prev.map(med => {
                if (med.id === formId) {
                    return {
                        ...med,
                        name: formName,
                        manufacturer: formManufacturer,
                        spec: formSpec,
                        unit: formUnit,
                        price: numericPrice,
                        fee: numericFee,
                        route: formRoute,
                        insuranceType: formInsuranceType,
                        inHospital: formInHospital
                    };
                }
                return med;
            }));
            alert(`${formName} 약품 정보가 성공적으로 수정되었습니다.`);
        }
        
        // 모달 닫기
        setIsModalOpen(false);
    };

    // 검색어 및 투여경로 필터 연산
    const filteredMedicines = medicines.filter((med) => {
        const matchesSearch = 
            med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            med.manufacturer.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRoute = selectedRoute === 'all' || med.route === selectedRoute;

        return matchesSearch && matchesRoute;
    });

    const columns: Column<Medicine>[] = [
        { header: '약품 코드', key: 'id', width: '100px' },
        { 
            header: '제품명', 
            key: 'name', 
            width: '180px',
            render: (row) => <span className={styles.medicineName}>{row.name}</span>
        },
        { header: '제조사', key: 'manufacturer', width: '140px' },
        { header: '규격', key: 'spec', width: '80px' },
        { 
            header: '단위', 
            key: 'unit', 
            width: '60px',
            align: 'center'
        },
        {
            header: (
                <div style={{ display: 'flex', justifyContent: 'flex-start', width: '100%' }}>
                    <Dropdown
                        align="left"
                        trigger={(isOpen) => (
                            <button 
                                type="button"
                                className={styles.routeDropdownBtn}
                            >
                                <span className={selectedRoute !== 'all' ? styles.routeFilterTextActive : ''}>
                                    {selectedRoute === 'all' ? '투여 경로' : selectedRoute}
                                </span>
                                <svg className={`${styles.dropdownSvg} ${isOpen ? styles.isOpen : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        )}
                    >
                        {['all', '경구', '주사(정맥)', '주사(근육)', '주사(피하)', '외용', '흡입'].map((route) => (
                            <div 
                                key={route}
                                className={selectedRoute === route ? 'active' : ''} 
                                onClick={() => {
                                    setSelectedRoute(route as 'all' | '경구' | '주사(정맥)' | '주사(근육)' | '주사(피하)' | '외용' | '흡입');
                                }}
                            >
                                {route === 'all' ? '전체' : route}
                            </div>
                        ))}
                    </Dropdown>
                </div>
            ),
            key: 'route',
            width: '90px',
            align: 'left',
            render: (row) => {
                let dotClass = styles.dotOral;
                if (row.route.startsWith('주사')) dotClass = styles.dotInject;
                else if (row.route === '외용') dotClass = styles.dotExternal;
                else if (row.route === '흡입') dotClass = styles.dotInhale;
                
                return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '6px', width: '100%', paddingLeft: '16px' }}>
                        <span className={`${styles.statusDot} ${dotClass}`} />
                        <span>{row.route}</span>
                    </div>
                );
            }
        },
        { 
            header: '원내 여부', 
            key: 'inHospital', 
            width: '90px', 
            align: 'center',
            render: (row) => (
                <span className={row.inHospital === '원내' ? styles.textInHospital : styles.textOutHospital}>
                    {row.inHospital}
                </span>
            )
        },
        { 
            header: '단가', 
            key: 'price', 
            width: '90px', 
            align: 'right',
            render: (row) => <span className={styles.priceCell}>{row.price.toLocaleString()} 원</span> 
        },
        { 
            header: '수가', 
            key: 'fee', 
            width: '90px', 
            align: 'right',
            render: (row) => <span className={styles.priceCell}>{row.fee.toLocaleString()} 원</span> 
        },
        { 
            header: '급여 여부', 
            key: 'insuranceType', 
            width: '90px', 
            align: 'center' 
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.listCard}>
                {/* 상단 검색 필터 및 등록 버튼 한 줄 레이아웃 */}
                <div className={styles.filterRow}>
                    <div className={styles.inputWrapper}>
                        <Input
                            type="text"
                            size="sm"
                            placeholder="약품명 또는 제조사 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            leftIcon={
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                    <circle cx="11" cy="11" r="8"/>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                </svg>
                            }
                        />
                    </div>

                    <Button 
                        type="button" 
                        color="indigo" 
                        size="sm"
                        className={styles.registerBtn}
                        onClick={handleOpenRegister}
                    >
                        + 약품 등록
                    </Button>
                </div>
                
                {/* 하단 테이블 영역 */}
                <div className={styles.tableWrapper}>
                    <Table 
                        columns={columns} 
                        data={filteredMedicines} 
                        size="md" 
                        onRowClick={(row) => handleOpenView(row)}
                    />
                </div>
            </div>

            {/* 약품 등록/상세/수정 모달 */}
            {isModalOpen && (
                <Modal width="480px" height="auto" onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                            {modalMode === 'register' && '약품 등록'}
                            {modalMode === 'view' && '약품 상세 정보'}
                            {modalMode === 'edit' && '약품 정보 수정'}
                        </span>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>

                    <Modal.Content>
                        <form onSubmit={handleSubmitForm} className={styles.modalForm}>
                            <FormGroup size="md">
                                <FormRow columns={2} gap="md">
                                    <FormControl label="투여 경로" required>
                                        <Select
                                            size="sm"
                                            value={formRoute}
                                            onChange={(e) => setFormRoute(e.target.value as '경구' | '주사(정맥)' | '주사(근육)' | '주사(피하)' | '외용' | '흡입')}
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="경구">경구</option>
                                            <option value="주사(정맥)">주사(정맥)</option>
                                            <option value="주사(근육)">주사(근육)</option>
                                            <option value="주사(피하)">주사(피하)</option>
                                            <option value="외용">외용</option>
                                            <option value="흡입">흡입</option>
                                        </Select>
                                    </FormControl>

                                    <FormControl label="원내 여부" required>
                                        <Select
                                            size="sm"
                                            value={formInHospital}
                                            onChange={(e) => setFormInHospital(e.target.value as '원내' | '원외')}
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="원내">원내</option>
                                            <option value="원외">원외</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="약품 코드" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="예: MED-0008"
                                            value={formId}
                                            onChange={(e) => setFormId(e.target.value)}
                                            disabled={modalMode === 'edit' || modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>
                                </FormRow>
                                
                                <FormRow columns={2} gap="md">
                                    <FormControl label="제품명" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="제품명을 입력해 주세요"
                                            value={formName}
                                            onChange={(e) => setFormName(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>
                                    
                                    <FormControl label="제조사" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="제조사명을 입력해 주세요"
                                            value={formManufacturer}
                                            onChange={(e) => setFormManufacturer(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2} gap="md">
                                    <FormControl label="규격" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="예: 500mg"
                                            value={formSpec}
                                            onChange={(e) => setFormSpec(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>

                                    <FormControl label="단위" required>
                                        <Select
                                            size="sm"
                                            value={formUnit}
                                            onChange={(e) => setFormUnit(e.target.value)}
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="정">정</option>
                                            <option value="포">포</option>
                                            <option value="앰플">앰플</option>
                                            <option value="병">병</option>
                                            <option value="통">통</option>
                                            <option value="개">개</option>
                                            <option value="갑">갑</option>
                                            <option value="튜브">튜브</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="급여 여부" required>
                                        <Select
                                            size="sm"
                                            value={formInsuranceType}
                                            onChange={(e) => setFormInsuranceType(e.target.value as '급여' | '비급여')}
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="급여">급여</option>
                                            <option value="비급여">비급여</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2} gap="md">
                                    <FormControl label="단가 (원)" required>
                                        <Input
                                            type="number"
                                            size="sm"
                                            placeholder="예: 150"
                                            value={formPrice}
                                            onChange={(e) => setFormPrice(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>

                                    <FormControl label="수가 (원)" required>
                                        <Input
                                            type="number"
                                            size="sm"
                                            placeholder="예: 180"
                                            value={formFee}
                                            onChange={(e) => setFormFee(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            <div className={styles.modalFooter}>
                                {modalMode === 'view' ? (
                                    <Button 
                                        type="button" 
                                        color="indigo" 
                                        size="md"
                                        fullWidth
                                        className={styles.submitBtn}
                                        onClick={(e) => handleOpenEdit(e)}
                                    >
                                        수정하기
                                    </Button>
                                ) : (
                                    <Button 
                                        type="submit" 
                                        color="indigo" 
                                        size="md"
                                        fullWidth
                                        className={styles.submitBtn}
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
                                                onClick={() => handleDelete(formId)}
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
