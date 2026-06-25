import { useState, useEffect, useRef } from "react";
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Table } from '../../../components/ui/Table';
import { Modal, type ModalRef } from '../../../components/modal/Modal';
import { Tab } from '../../../components/tab/Tab';
import styles from './TestItemManagement.module.css';
import {
    getTestItems,
    createTestItem,
    updateTestItem,
    deleteTestItem,
} from '../clinical.api';

// ── 타입 정의 ──────────────────────────────────────────────────────────────────

type SpecimenType = '혈액' | '요' | '체액';
type ModalMode = 'register' | 'edit' | 'view';

interface TestItem {
    code: string;
    name: string;
    specimenType: SpecimenType;
    unit: string;
    minNormal: number;
    maxNormal: number;
}

// ── 컴포넌트 ───────────────────────────────────────────────────────────────────

export const TestItemManagement = () => {

    // ── 상태 ──────────────────────────────────────────────────────────────────

    const [items, setItems] = useState<TestItem[]>([]);
    const [selectedTab, setSelectedTab] = useState<string>('전체');
    const [searchQuery, setSearchQuery] = useState('');
    const [modalMode, setModalMode] = useState<ModalMode>('register');

    // 폼 상태
    const [formCode, setFormCode] = useState('');
    const [formName, setFormName] = useState('');
    const [formType, setFormType] = useState<SpecimenType>('혈액');
    const [formUnit, setFormUnit] = useState('');
    const [formMin, setFormMin] = useState('');
    const [formMax, setFormMax] = useState('');

    // Modal ref - useRef로 열고 닫음
    const modalRef = useRef<ModalRef>(null);

    // ── 목록 불러오기 ──────────────────────────────────────────────────────────

    const loadItems = async () => {
        const data = await getTestItems();
        const mapped = data.map(vo => ({
            code: vo.itemCode,
            name: vo.itemName,
            specimenType: vo.specimenType as SpecimenType,
            unit: vo.unit,
            minNormal: vo.minNormal,
            maxNormal: vo.maxNormal,
        }));
        setItems(mapped);
    };

    useEffect(() => {
        loadItems().catch(err => console.error('목록 조회 실패:', err));
    }, []);

    // ── 폼 초기화 ─────────────────────────────────────────────────────────────

    const resetForm = () => {
        setFormCode('');
        setFormName('');
        setFormType('혈액');
        setFormUnit('');
        setFormMin('');
        setFormMax('');
    };

    // ── 등록 버튼 클릭 ────────────────────────────────────────────────────────

    const handleOpenRegister = () => {
        resetForm();
        setModalMode('register');
        modalRef.current?.open();
    };

    // ── 행 클릭 → 상세조회 ────────────────────────────────────────────────────

    const handleRowClick = (item: TestItem) => {
        setFormCode(item.code);
        setFormName(item.name);
        setFormType(item.specimenType);
        setFormUnit(item.unit);
        setFormMin(String(item.minNormal));
        setFormMax(String(item.maxNormal));
        setModalMode('view');
        modalRef.current?.open();
    };

    // ── 저장 (등록/수정) ──────────────────────────────────────────────────────

    const handleSave = async () => {
        if (!formCode || !formName || !formMin || !formMax) {
            alert('필수 정보를 모두 입력해 주세요.');
            return;
        }

        try {
            if (modalMode === 'register') {
                await createTestItem({
                    itemCode: formCode.trim().toUpperCase(),
                    itemName: formName.trim(),
                    specimenType: formType,
                    minNormal: Number(formMin),
                    maxNormal: Number(formMax),
                    unit: formUnit.trim(),
                });
                alert('등록되었습니다!');
            } else {
                await updateTestItem(formCode, {
                    itemName: formName.trim(),
                    specimenType: formType,
                    minNormal: Number(formMin),
                    maxNormal: Number(formMax),
                    unit: formUnit.trim(),
                });
                alert('수정되었습니다!');
            }
            modalRef.current?.close();
            resetForm();
            await loadItems();
        } catch (err) {
            alert('저장 실패! 다시 시도해주세요.');
            console.error(err);
        }
    };

    // ── 삭제 ──────────────────────────────────────────────────────────────────

    const handleDelete = async () => {
        if (!window.confirm(`[${formCode}] 항목을 정말 삭제하시겠습니까?`)) return;

        try {
            await deleteTestItem(formCode);
            alert('삭제되었습니다!');
            modalRef.current?.close();
            resetForm();
            await loadItems();
        } catch (err) {
            alert('삭제 실패! 다시 시도해주세요.');
            console.error(err);
        }
    };

    // ── 필터링 ────────────────────────────────────────────────────────────────

    const filteredItems = items.filter(item => {
        const matchTab = selectedTab === '전체' || item.specimenType === selectedTab;
        const q = searchQuery.trim().toLowerCase();
        const matchSearch = !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
        return matchTab && matchSearch;
    });

    // ── 렌더 ──────────────────────────────────────────────────────────────────

    return (
        <div className={styles.container}>

            {/* 검색창 + 등록버튼 */}
            <div className={styles.headerRow}>
                 <div className={styles.searchWrapper}>
                <Input
                    color="amber"
                    size="sm"
                    placeholder="검사명 또는 코드 검색..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />
                </div>
                <Button color="amber" size="sm" width="auto" onClick={handleOpenRegister}>
                    + 검사 등록
                </Button>
            </div>

            {/* 검체 구분 탭 */}
            <div className={styles.tabWrapper}>
            <Tab color="amber" onTabChange={setSelectedTab}>
                <Tab.List>
                    <Tab.List.TabButton target="전체" default>전체</Tab.List.TabButton>
                    <Tab.List.TabButton target="혈액">혈액</Tab.List.TabButton>
                    <Tab.List.TabButton target="요">요</Tab.List.TabButton>
                    <Tab.List.TabButton target="체액">체액</Tab.List.TabButton>
                </Tab.List>
            </Tab>
            </div>

            {/* 검사항목 테이블 */}
         <div className={styles.tableWrapper}>
            <Table color="amber" widths={[7, 12, 35, 12, 10, 10, 14]}>
                <Table.Header>
                    <Table.Row>
                        <Table.Cell>No</Table.Cell>
                        <Table.Cell>코드</Table.Cell>
                        <Table.Cell>검사 항목명</Table.Cell>
                        <Table.Cell align="center">구분</Table.Cell>
                        <Table.Cell align="center">최솟값</Table.Cell>
                        <Table.Cell align="center">최댓값</Table.Cell>
                        <Table.Cell align="center">단위</Table.Cell>
                    </Table.Row>
                </Table.Header>
                <Table.Body emptyMessage="등록된 검사 항목이 없습니다.">
                    {filteredItems.map((item, idx) => (
                        <Table.Row
                            key={item.code}
                            onClick={() => handleRowClick(item)}
                        >
                            <Table.Cell>{idx + 1}</Table.Cell>
                            <Table.Cell>{item.code}</Table.Cell>
                            <Table.Cell>{item.name}</Table.Cell>
                            <Table.Cell align="center">{item.specimenType}</Table.Cell>
                            <Table.Cell align="center">{item.minNormal}</Table.Cell>
                            <Table.Cell align="center">{item.maxNormal}</Table.Cell>
                            <Table.Cell align="center">{item.unit || '-'}</Table.Cell>
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table>
            </div>

            {/* 모달 - ref로 열고 닫음 */}
            <Modal ref={modalRef} width="460px" color="amber">
                <Modal.Header>
                    {modalMode === 'register' && '신규 검사 항목 등록'}
                    {modalMode === 'view' && '검사 항목 상세'}
                    {modalMode === 'edit' && '검사 항목 수정'}
                </Modal.Header>
                <Modal.Body>
                    <div className={styles.formRow2}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>약칭 / 코드</label>
                            <Input
                                color="amber"
                                size="sm"
                                placeholder="예: WBC"
                                value={formCode}
                                disabled={modalMode !== 'register'}
                                onChange={e => setFormCode(e.target.value)}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>검체 구분</label>
                            <Select
                                color="amber"
                                size="sm"
                                value={formType}
                                disabled={modalMode === 'view'}
                                onChange={e => setFormType(e.target.value as SpecimenType)}
                            >
                                <option value="혈액">혈액</option>
                                <option value="요">요</option>
                                <option value="체액">체액</option>
                            </Select>
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>검사 항목명</label>
                        <Input
                            color="amber"
                            size="sm"
                            placeholder="예: WBC (백혈구 수)"
                            value={formName}
                            readOnly={modalMode === 'view'}
                            onChange={e => setFormName(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow2}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>최소 정상치</label>
                            <Input
                                color="amber"
                                size="sm"
                                type="number"
                                placeholder="최솟값"
                                value={formMin}
                                readOnly={modalMode === 'view'}
                                onChange={e => setFormMin(e.target.value)}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>최대 정상치</label>
                            <Input
                                color="amber"
                                size="sm"
                                type="number"
                                placeholder="최댓값"
                                value={formMax}
                                readOnly={modalMode === 'view'}
                                onChange={e => setFormMax(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>단위</label>
                        <Input
                            color="amber"
                            size="sm"
                            placeholder="예: x10³/μL"
                            value={formUnit}
                            readOnly={modalMode === 'view'}
                            onChange={e => setFormUnit(e.target.value)}
                        />
                    </div>

                    {/* 버튼 영역 */}
                    {modalMode === 'view' ? (
                        <div className={styles.btnGroup}>
                            <Button color="amber" size="md" fullWidth
                                onClick={() => setModalMode('edit')}>
                                수정하기
                            </Button>
                            <Button color="red" size="md" fullWidth
                                onClick={handleDelete}>
                                삭제하기
                            </Button>
                        </div>
                    ) : (
                        <Button color="amber" size="md" fullWidth onClick={handleSave}>
                            저장
                        </Button>
                    )}
                </Modal.Body>
            </Modal>
        </div>
    );
};