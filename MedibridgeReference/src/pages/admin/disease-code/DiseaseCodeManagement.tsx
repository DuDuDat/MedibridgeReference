import { useState } from 'react';
import styles from './DiseaseCodeManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { FormControl } from '../../../components/FormControl';
import { Modal } from '../../../components/Modal';
import { Select } from '../../../components/Select';

interface DiseaseCodeItem {
    code: string;
    koName: string;
    enName: string;
    category: '주요상병' | '일반상병' | '법정전염병';
}

const INITIAL_DISEASE_CODES: DiseaseCodeItem[] = [
    { code: 'I10', koName: '본태성(원발성) 고혈압', enName: 'Essential (primary) hypertension', category: '주요상병' },
    { code: 'E11.9', koName: '합병증이 없는 2형 당뇨병', enName: 'Type 2 diabetes mellitus without complications', category: '주요상병' },
    { code: 'J20.9', koName: '상세불명의 급성 기관지염', enName: 'Acute bronchitis, unspecified', category: '일반상병' },
    { code: 'S52.50', koName: '요골 하단의 폐쇄성 골절', enName: 'Fracture of lower end of radius, closed', category: '일반상병' },
    { code: 'K21.9', koName: '식도염을 동반하지 않은 위-식도역류병', enName: 'Gastro-oesophageal reflux disease without esophagitis', category: '주요상병' },
    { code: 'M50.1', koName: '신경병증을 동반한 경추간판장애', enName: 'Cervical disc disorder with radiculopathy', category: '일반상병' },
    { code: 'N30.0', koName: '급성 방광염', enName: 'Acute cystitis', category: '일반상병' },
    { code: 'A09.9', koName: '상세불명 기원의 위장염 및 결장염', enName: 'Gastroenteritis and colitis of unspecified origin', category: '일반상병' },
    { code: 'A00.0', koName: '콜레라', enName: 'Cholera due to Vibrio cholerae 01, biovar cholerae', category: '법정전염병' }
];

export const DiseaseCodeManagement = () => {
    const [diseaseList, setDiseaseList] = useState<DiseaseCodeItem[]>(INITIAL_DISEASE_CODES);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'register' | 'edit' | 'view'>('register');
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);

    // Form fields state
    const [formCode, setFormCode] = useState('');
    const [formKoName, setFormKoName] = useState('');
    const [formEnName, setFormEnName] = useState('');
    const [formCategory, setFormCategory] = useState<'주요상병' | '일반상병' | '법정전염병'>('일반상병');

    const clearForm = () => {
        setFormCode('');
        setFormKoName('');
        setFormEnName('');
        setFormCategory('일반상병');
    };

    // Open view modal
    const handleOpenView = (item: DiseaseCodeItem) => {
        setModalMode('view');
        setFormCode(item.code);
        setFormKoName(item.koName);
        setFormEnName(item.enName);
        setFormCategory(item.category);
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // Open register modal
    const handleOpenRegister = () => {
        setModalMode('register');
        clearForm();
        setIsDeleteToggled(false);
        setIsModalOpen(true);
    };

    // Transition to edit mode inside modal
    const handleOpenEdit = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setModalMode('edit');
        setIsDeleteToggled(false);
    };

    // Save or Update handler
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        const code = formCode.trim().toUpperCase();
        const koName = formKoName.trim();
        const enName = formEnName.trim();
        const category = formCategory;

        if (!code || !koName || !enName) {
            alert('상병 코드, 국문 상병명, 영문 상병명은 필수 입력 항목입니다.');
            return;
        }

        const newDiseaseItem: DiseaseCodeItem = {
            code,
            koName,
            enName,
            category
        };

        if (modalMode === 'register') {
            // Check duplicate code
            const isDuplicate = diseaseList.some(item => item.code.toUpperCase() === code);
            if (isDuplicate) {
                alert('이미 등록된 상병 코드입니다.');
                return;
            }

            setDiseaseList(prev => [...prev, newDiseaseItem]);
            alert('상병 코드가 성공적으로 등록되었습니다.');
            setIsModalOpen(false);
        } else {
            // Edit mode
            setDiseaseList(prev => prev.map(item => item.code === code ? newDiseaseItem : item));
            alert('상병 정보가 성공적으로 수정되었습니다.');
            setIsModalOpen(false);
        }
    };

    // Delete handler
    const handleDelete = (code: string) => {
        if (window.confirm(`정말 '${code}' 상병 코드를 삭제하시겠습니까?`)) {
            setDiseaseList(prev => prev.filter(item => item.code !== code));
            setIsModalOpen(false);
            alert('상병 코드가 삭제되었습니다.');
        }
    };

    // Filter list by search query
    const filteredList = diseaseList.filter(item => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;

        return (
            item.code.toLowerCase().includes(query) ||
            item.koName.toLowerCase().includes(query) ||
            item.enName.toLowerCase().includes(query)
        );
    });

    const columns: Column<DiseaseCodeItem>[] = [
        {
            header: '상병 코드',
            key: 'code',
            width: '20%',
            render: (row) => <span className={styles.diseaseCode}>{row.code}</span>
        },
        {
            header: '국문 상병명',
            key: 'koName',
            width: '35%',
            render: (row) => <span className={styles.diseaseName}>{row.koName}</span>
        },
        {
            header: '영문 상병명',
            key: 'enName',
            width: '30%',
            render: (row) => <span className={styles.diseaseEnName}>{row.enName}</span>
        },
        {
            header: '구분',
            key: 'category',
            width: '15%',
            align: 'left',
            render: (row) => {
                let dotClass = styles.dotGeneral;
                if (row.category === '주요상병') dotClass = styles.dotPrimary;
                if (row.category === '법정전염병') dotClass = styles.dotLegal;
                return (
                    <div className={styles.categoryDotWrapper}>
                        <span className={`${styles.categoryDot} ${dotClass}`} />
                        <span className={styles.categoryText}>{row.category}</span>
                    </div>
                );
            }
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.mainCard}>
                {/* Search and Filter */}
                <div className={styles.filterSection}>
                    <div className={styles.filterRow}>
                        <div className={styles.inputWrapper}>
                            <Input
                                type="text"
                                size="sm"
                                placeholder="상병 코드 또는 상병명 검색..."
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
                            size="sm" 
                            onClick={handleOpenRegister}
                            color="blue"
                            className={styles.addBtn}
                        >
                            신규 등록
                        </Button>
                    </div>
                </div>

                {/* Disease Table */}
                <div className={styles.tableSection}>
                    <Table
                        columns={columns}
                        data={filteredList}
                        size="md"
                        color="blue"
                        onRowClick={(row) => handleOpenView(row)}
                        emptyMessage="등록된 상병 코드가 없습니다."
                    />
                </div>
            </div>

            {/* Disease Modal */}
            {isModalOpen && (
                <Modal width="480px" height="auto" onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                            {modalMode === 'register' && '상병 코드 등록'}
                            {modalMode === 'view' && '상병 코드 상세 정보'}
                            {modalMode === 'edit' && '상병 정보 수정'}
                        </span>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>

                    <Modal.Content>
                        <form onSubmit={handleSave} className={styles.modalForm}>
                            <FormGroup size="md">
                                <FormRow columns={1}>
                                    <FormControl label="상병 구분" required>
                                        <Select
                                            size="sm"
                                            value={formCategory}
                                            onChange={(e) => setFormCategory(e.target.value as '주요상병' | '일반상병' | '법정전염병')}
                                            disabled={modalMode === 'view'}
                                        >
                                            <option value="일반상병">일반상병</option>
                                            <option value="주요상병">주요상병</option>
                                            <option value="법정전염병">법정전염병</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="상병 코드" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="예: I10"
                                            value={formCode}
                                            onChange={(e) => setFormCode(e.target.value)}
                                            disabled={modalMode === 'edit' || modalMode === 'view'}
                                            required
                                            color="blue"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="국문 상병명" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="한글 진단명을 입력하세요"
                                            value={formKoName}
                                            onChange={(e) => setFormKoName(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                            color="blue"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="영문 상병명" required>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="영문 진단명을 입력하세요"
                                            value={formEnName}
                                            onChange={(e) => setFormEnName(e.target.value)}
                                            disabled={modalMode === 'view'}
                                            readOnly={modalMode === 'view'}
                                            required
                                            color="blue"
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            <div className={styles.modalFooter}>
                                {modalMode === 'view' ? (
                                    <Button 
                                        type="button" 
                                        color="blue" 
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
                                        color="blue" 
                                        size="md"
                                        fullWidth
                                        className={styles.submitBtn}
                                    >
                                        저장
                                    </Button>
                                )}
                            </div>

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

