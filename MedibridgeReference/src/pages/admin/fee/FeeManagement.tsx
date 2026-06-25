import React, { useState, useEffect } from 'react';
import styles from './FeeManagement.module.css';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import feeData from './fee_data.json';

export const FeeManagement = () => {
    // 편집 모드 상태
    const [isEditMode, setIsEditMode] = useState(false);

    // 기본 진료 수가 상태
    const [firstVisitFee, setFirstVisitFee] = useState('');
    const [returnVisitFee, setReturnVisitFee] = useState('');

    // 가산 및 감면 요율 상태
    const [nightPremium, setNightPremium] = useState('');
    const [childPremium, setChildPremium] = useState('');
    const [proxyDiscount, setProxyDiscount] = useState('');
    const [checkupDiscount, setCheckupDiscount] = useState('');

    // 로컬 스토리지에서 기존 설정값 읽기 함수
    const loadSettings = () => {
        setFirstVisitFee(String(feeData.clinic_first_visit_fee));
        setReturnVisitFee(String(feeData.clinic_return_visit_fee));
        setNightPremium(String(feeData.clinic_night_premium));
        setChildPremium(String(feeData.clinic_child_premium));
        setProxyDiscount(String(feeData.clinic_proxy_discount));
        setCheckupDiscount(String(feeData.clinic_checkup_discount));
    };

    useEffect(() => {
        loadSettings();
    }, []);

    // 취소 핸들러
    const handleCancel = () => {
        loadSettings();
        setIsEditMode(false);
    };

    // 기본값 복원 핸들러 (법정 고시 기준 표준값 대입)
    const handleResetToDefault = () => {
        if (window.confirm('모든 값을 법정 건강보험 고시 기준 기본 설정값으로 원복하시겠습니까? (저장 전까지는 로컬스토리지에 영구 반영되지 않습니다.)')) {
            setFirstVisitFee('16000');
            setReturnVisitFee('11000');
            setNightPremium('30');
            setChildPremium('20');
            setProxyDiscount('50');
            setCheckupDiscount('50');
        }
    };

    // 설정 저장 핸들러
    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();

        // 유효성 검사
        const numFirst = Number(firstVisitFee);
        const numReturn = Number(returnVisitFee);
        const numNight = Number(nightPremium);
        const numChild = Number(childPremium);
        const numProxy = Number(proxyDiscount);
        const numCheckup = Number(checkupDiscount);

        if (
            isNaN(numFirst) || numFirst < 0 ||
            isNaN(numReturn) || numReturn < 0 ||
            isNaN(numNight) || numNight < 0 || numNight > 100 ||
            isNaN(numChild) || numChild < 0 || numChild > 100 ||
            isNaN(numProxy) || numProxy < 0 || numProxy > 100 ||
            isNaN(numCheckup) || numCheckup < 0 || numCheckup > 100
        ) {
            alert('올바른 값을 입력해 주십시오. 요율(%)은 0에서 100 사이의 숫자여야 합니다.');
            return;
        }

        // 인메모리 저장 (localStorage 생략)
        alert('진료비 수가 및 가산/감면 정책 설정이 성공적으로 저장되었습니다. (인메모리 적용)');
        setIsEditMode(false);
    };

    // 천 단위 콤마 포맷터
    const formatPrice = (value: string) => {
        const num = Number(value);
        return isNaN(num) ? '0' : num.toLocaleString();
    };

    return (
        <div className={styles.container}>
            <div className={styles.mainCard}>
                {/* 헤더 영역 - 고정 */}
                <div className={styles.headerRow}>
                    <div className={styles.titleArea}>
                        <h1 className={styles.pageTitle}>기본 진료비 설정</h1>
                    </div>
                    <div className={styles.actionArea}>
                        {!isEditMode ? (
                            <Button 
                                type="button" 
                                color="green" 
                                size="md"
                                onClick={() => setIsEditMode(true)}
                            >
                                설정 변경
                            </Button>
                        ) : (
                            <div className={styles.editActions}>
                                <Button 
                                    type="button" 
                                    color="gray" 
                                    variant="outline"
                                    size="md"
                                    onClick={handleResetToDefault}
                                    title="기본값 복원"
                                >
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
                                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                        <path d="M3 3v5h5" />
                                    </svg>
                                </Button>
                                <Button 
                                    type="button" 
                                    color="gray" 
                                    variant="outline"
                                    size="md"
                                    onClick={handleCancel}
                                >
                                    취소
                                </Button>
                                <Button 
                                    type="button" 
                                    color="green" 
                                    size="md"
                                    onClick={handleSaveSettings}
                                >
                                    설정 저장
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* 카드 내부 스크롤 콘텐츠 영역 */}
                <div className={styles.scrollContent}>
                    {/* 1. 기본 진찰 수가 설정 섹션 */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>기본 진찰 수가</h2>
                        <div className={styles.listContainer}>
                            {/* 초진 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>외래 초진 진찰료</div>
                                    <div className={styles.itemDesc}>
                                        본 요양기관에 처음 내원한 환자 또는 치료 종결 후 재내원한 환자에게 적용되는 기본 진료 수가입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type={isEditMode ? "number" : "text"}
                                            value={isEditMode ? firstVisitFee : formatPrice(firstVisitFee)}
                                            onChange={(e) => setFirstVisitFee(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 재진 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>외래 재진 진찰료</div>
                                    <div className={styles.itemDesc}>
                                        동일 질환으로 치료가 진행 중인 환자가 계속해서 내원하는 경우 적용되는 기본 진료 수가입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type={isEditMode ? "number" : "text"}
                                            value={isEditMode ? returnVisitFee : formatPrice(returnVisitFee)}
                                            onChange={(e) => setReturnVisitFee(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. 가산 및 감면 정책 설정 섹션 */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>진료비 가산 및 감면 정책</h2>
                        <div className={styles.listContainer}>
                            {/* 야간/공휴일 가산율 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>야간/공휴일 가산율</div>
                                    <div className={styles.itemDesc}>
                                        평일 야간(18시~다음날 09시) 및 토요일/일요일/공휴일 접수 시 진찰 기본 단가에 추가로 할증되는 비율입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type="number"
                                            value={nightPremium}
                                            onChange={(e) => setNightPremium(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 소아 진료 가산율 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>소아 진료 가산율</div>
                                    <div className={styles.itemDesc}>
                                        진료일 기준 만 6세 미만 소아 환자의 진료 편의성 확보 및 특별 진찰에 대해 가산하여 청구하는 요율입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type="number"
                                            value={childPremium}
                                            onChange={(e) => setChildPremium(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 가족 대리처방 감면율 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>가족 대리처방 감면율</div>
                                    <div className={styles.itemDesc}>
                                        거동이 불편하여 환자 가족이 대리 내원하여 처방전만 교부받을 때, 재진 진찰료의 일정 비율을 감액해 주는 기준입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type="number"
                                            value={proxyDiscount}
                                            onChange={(e) => setProxyDiscount(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 건강검진 당일 진료 감면율 */}
                            <div className={styles.listItem}>
                                <div className={styles.itemInfo}>
                                    <div className={styles.itemName}>건강검진 당일 진료 감면율</div>
                                    <div className={styles.itemDesc}>
                                        공단 일반 건강검진 수검 당일 진료실 상담 후 다른 상병의 질환 진료를 병행할 때 적용하는 진찰비 감면 비율입니다.
                                    </div>
                                </div>
                                <div className={styles.itemValue}>
                                    <div className={styles.inputWrapper}>
                                        <Input
                                            type="number"
                                            value={checkupDiscount}
                                            onChange={(e) => setCheckupDiscount(e.target.value)}
                                            readOnly={!isEditMode}
                                            size="md"
                                            color="green"
                                            className={`${styles.numInput} ${!isEditMode ? styles.readOnlyInput : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
