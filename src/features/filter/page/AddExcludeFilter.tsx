import React, { useState } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    IconButton,
    Card,
    CardContent,
    Divider,
    InputAdornment,
    Menu,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

interface AddExcludeFilterProps {
    open: boolean;
    onClose: () => void;
}

const AddExcludeFilter: React.FC<AddExcludeFilterProps> = ({ open, onClose }) => {
    const [excludeTarget, setExcludeTarget] = useState('');
    const [excludeItem, setExcludeItem] = useState('');
    const [excludeValue, setExcludeValue] = useState('');
    const [minValue, setMinValue] = useState('');
    const [maxValue, setMaxValue] = useState('');
    const [excludeReason, setExcludeReason] = useState('');
    const [createdDate, setCreatedDate] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPattern, setSelectedPattern] = useState('');
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const [selectedDetails, setSelectedDetails] = useState<string[]>([]);
    const [usageMenuAnchor, setUsageMenuAnchor] = useState<null | HTMLElement>(null);
    const [detailMenuAnchor, setDetailMenuAnchor] = useState<null | HTMLElement>(null);

    const patternOptions = ['전체', '패턴 A', '패턴 B', '패턴 C'];
    
    const usageOptions = [
        {
            category: '사용 여부',
            items: ['사용 중', '미사용']
        },
        {
            category: '적용 범위',
            items: ['전체', '부분']
        }
    ];
    
    const detailOptions = [
        {
            category: '보호등급',
            items: ['1급', '2급', '3급']
        },
        {
            category: '패턴',
            items: ['정규식', '와일드카드', '정확히 일치']
        }
    ];

    const handleAddTag = (tag: string) => {
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    const toggleOption = (option: string) => {
        setSelectedOptions(prev =>
            prev.includes(option)
                ? prev.filter(item => item !== option)
                : [...prev, option]
        );
    };

    const toggleDetail = (option: string) => {
        setSelectedDetails(prev =>
            prev.includes(option)
                ? prev.filter(item => item !== option)
                : [...prev, option]
        );
    };

    const handleSubmit = () => {
        // 제출 로직
        console.log({
            excludeTarget,
            excludeItem,
            excludeValue,
            minValue,
            maxValue,
            excludeReason,
            createdDate,
            tags
        });
        onClose();
    };

    if (!open) return null;

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: 'rgba(0, 0, 0, 0.3)',
                zIndex: 1200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
            onClick={onClose}
        >
            <Box
                sx={{
                    width: '50%',
                    height: '85vh',
                    bgcolor: '#ffffff',
                    borderRadius: '8px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* 헤더 */}
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    p: 2.5,
                    borderBottom: '1px solid #e5e7eb',
                    bgcolor: '#fafbfc'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '16px', color: '#1f2937' }}>
                        제외 대상 필터 추가
                    </Typography>
                    <IconButton onClick={onClose} sx={{ color: '#6b7280' }}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                {/* 필터 섹션 */}
                <Box sx={{ p: 2.5, borderBottom: '1px solid #e5e7eb', bgcolor: '#f9fafb' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                        {/* 왼쪽: 패턴/여부/상세 필터 */}
                        <Box sx={{ display: 'flex', gap: 1.5, flex: 1 }}>
                            <FormControl size="small" sx={{ minWidth: 120, flex: 1 }}>
                                <Select
                                    value={selectedPattern}
                                    displayEmpty
                                    onChange={(e) => setSelectedPattern(e.target.value)}
                                    sx={{
                                        fontSize: '13px',
                                        bgcolor: '#fff',
                                        borderRadius: '6px',
                                        '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                                    }}
                                    renderValue={(value) => value === '' ? <span style={{ color: '#aaa' }}>패턴</span> : value}
                                >
                                    <MenuItem value="">전체</MenuItem>
                                    {patternOptions.map((option) => (
                                        <MenuItem key={option} value={option}>{option}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <Button
                                onClick={(e) => setUsageMenuAnchor(e.currentTarget)}
                                endIcon={<KeyboardArrowDownIcon />}
                                sx={{
                                    minWidth: 90,
                                    flex: 1,
                                    height: 32,
                                    textTransform: 'none',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#6b7280',
                                    bgcolor: '#fff',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '4px',
                                    justifyContent: 'space-between',
                                    px: 1.5,
                                }}
                            >
                                여부 {selectedOptions.length > 0 && `(${selectedOptions.length})`}
                            </Button>
                            <Menu
                                anchorEl={usageMenuAnchor}
                                open={Boolean(usageMenuAnchor)}
                                onClose={() => setUsageMenuAnchor(null)}
                                PaperProps={{
                                    sx: {
                                        minWidth: 280,
                                        mt: 0.5,
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                        borderRadius: '6px',
                                    },
                                }}
                            >
                                <Box sx={{ px: 2, py: 1.5 }}>
                                    {usageOptions.map((group, groupIdx) => (
                                        <Box key={groupIdx} sx={{ mb: groupIdx < usageOptions.length - 1 ? 1.5 : 0 }}>
                                            <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#1f2937', mb: 1 }}>
                                                {group.category}
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {group.items.map((item) => (
                                                    <Chip
                                                        key={item}
                                                        label={item}
                                                        onClick={() => toggleOption(item)}
                                                        sx={{
                                                            bgcolor: selectedOptions.includes(item) ? '#3b82f6' : '#f3f4f6',
                                                            color: selectedOptions.includes(item) ? '#fff' : '#6b7280',
                                                            fontSize: '11px',
                                                            cursor: 'pointer',
                                                            height: 24,
                                                        }}
                                                    />
                                                ))}
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            </Menu>

                            <Button
                                onClick={(e) => setDetailMenuAnchor(e.currentTarget)}
                                endIcon={<KeyboardArrowDownIcon />}
                                sx={{
                                    minWidth: 90,
                                    flex: 1,
                                    height: 32,
                                    textTransform: 'none',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#6b7280',
                                    bgcolor: '#fff',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '4px',
                                    justifyContent: 'space-between',
                                    px: 1.5,
                                }}
                            >
                                상세 {selectedDetails.length > 0 && `(${selectedDetails.length})`}
                            </Button>
                            <Menu
                                anchorEl={detailMenuAnchor}
                                open={Boolean(detailMenuAnchor)}
                                onClose={() => setDetailMenuAnchor(null)}
                                PaperProps={{
                                    sx: {
                                        minWidth: 280,
                                        mt: 0.5,
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                        borderRadius: '6px',
                                    },
                                }}
                            >
                                <Box sx={{ px: 2, py: 1.5 }}>
                                    {detailOptions.map((group, groupIdx) => (
                                        <Box key={groupIdx} sx={{ mb: groupIdx < detailOptions.length - 1 ? 1.5 : 0 }}>
                                            <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#1f2937', mb: 1 }}>
                                                {group.category}
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {group.items.map((item) => (
                                                    <Chip
                                                        key={item}
                                                        label={item}
                                                        onClick={() => toggleDetail(item)}
                                                        sx={{
                                                            bgcolor: selectedDetails.includes(item) ? '#3b82f6' : '#f3f4f6',
                                                            color: selectedDetails.includes(item) ? '#fff' : '#6b7280',
                                                            fontSize: '11px',
                                                            cursor: 'pointer',
                                                            height: 24,
                                                        }}
                                                    />
                                                ))}
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            </Menu>
                        </Box>

                        {/* 오른쪽: 검색 */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextField
                                size="small"
                                placeholder="검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ fontSize: 14, color: '#9ca3af' }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    width: 160,
                                    '& .MuiOutlinedInput-root': {
                                        fontSize: '13px',
                                        '& fieldset': { borderColor: '#d1d5db' },
                                    },
                                }}
                            />
                        </Box>
                    </Box>

                    {/* 선택된 필터 표시 */}
                    {(selectedPattern || selectedOptions.length > 0 || selectedDetails.length > 0) && (
                        <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                            {selectedPattern && (
                                <Chip
                                    label={selectedPattern}
                                    onDelete={() => setSelectedPattern('')}
                                    size="small"
                                    sx={{
                                        bgcolor: '#dbeafe',
                                        color: '#1e40af',
                                        fontSize: '10px',
                                        height: 20,
                                    }}
                                />
                            )}
                            {selectedOptions.map((option) => (
                                <Chip
                                    key={option}
                                    label={option}
                                    onDelete={() => toggleOption(option)}
                                    size="small"
                                    sx={{
                                        bgcolor: '#dbeafe',
                                        color: '#1e40af',
                                        fontSize: '10px',
                                        height: 20,
                                    }}
                                />
                            ))}
                            {selectedDetails.map((detail) => (
                                <Chip
                                    key={detail}
                                    label={detail}
                                    onDelete={() => toggleDetail(detail)}
                                    size="small"
                                    sx={{
                                        bgcolor: '#dbeafe',
                                        color: '#1e40af',
                                        fontSize: '10px',
                                        height: 20,
                                    }}
                                />
                            ))}
                        </Box>
                    )}
                </Box>

                {/* 컨텐츠 */}
                <Box sx={{ flex: 1, overflow: 'auto', p: 2.5, bgcolor: '#ffffff' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* 왼쪽/오른쪽 나누기 */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                            {/* 왼쪽 */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>제외 대상</InputLabel>
                                    <Select
                                        value={excludeTarget}
                                        label="제외 대상"
                                        onChange={(e) => setExcludeTarget(e.target.value)}
                                    >
                                        <MenuItem value="주민등록번호">주민등록번호</MenuItem>
                                        <MenuItem value="여권번호">여권번호</MenuItem>
                                        <MenuItem value="운전면허번호">운전면허번호</MenuItem>
                                        <MenuItem value="외국인등록번호">외국인등록번호</MenuItem>
                                        <MenuItem value="사업자등록번호">사업자등록번호</MenuItem>
                                    </Select>
                                </FormControl>

                                <TextField
                                    fullWidth
                                    size="small"
                                    label="제외 항목"
                                    value={excludeItem}
                                    onChange={(e) => setExcludeItem(e.target.value)}
                                />

                                <TextField
                                    fullWidth
                                    size="small"
                                    label="제외값"
                                    value={excludeValue}
                                    onChange={(e) => setExcludeValue(e.target.value)}
                                />

                                <Box sx={{ display: 'flex', gap: 1.5 }}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="최소 값"
                                        value={minValue}
                                        onChange={(e) => setMinValue(e.target.value)}
                                    />
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="최대 값"
                                        value={maxValue}
                                        onChange={(e) => setMaxValue(e.target.value)}
                                    />
                                </Box>
                            </Box>

                            {/* 오른쪽 */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="제외사유"
                                    value={excludeReason}
                                    onChange={(e) => setExcludeReason(e.target.value)}
                                />

                                <TextField
                                    fullWidth
                                    size="small"
                                    label="생성일"
                                    type="date"
                                    value={createdDate}
                                    onChange={(e) => setCreatedDate(e.target.value)}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />

                                <Card sx={{ bgcolor: '#f9fafb', border: '1px solid #e5e7eb' }}>
                                    <CardContent sx={{ p: 1.5 }}>
                                        <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#1f2937', mb: 1 }}>
                                            태그
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                                            {tags.map((tag) => (
                                                <Chip
                                                    key={tag}
                                                    label={tag}
                                                    onDelete={() => handleRemoveTag(tag)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#dbeafe',
                                                        color: '#1e40af',
                                                        fontSize: '10px',
                                                        height: 20,
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                        <TextField
                                            size="small"
                                            placeholder="태그 추가..."
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') {
                                                    const target = e.target as HTMLInputElement;
                                                    handleAddTag(target.value);
                                                    target.value = '';
                                                }
                                            }}
                                            sx={{ width: '100%' }}
                                        />
                                    </CardContent>
                                </Card>
                            </Box>
                        </Box>

                        {/* 미리보기 섹션 */}
                        <Divider sx={{ my: 1 }} />
                        <Box>
                            <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', mb: 1.5 }}>
                                미리보기
                            </Typography>
                            <Box sx={{ 
                                bgcolor: '#f8fafc', 
                                border: '1px solid #e2e8f0', 
                                borderRadius: '6px', 
                                p: 1.5,
                                fontSize: '12px'
                            }}>
                                {excludeTarget || excludeItem || excludeValue ? (
                                    <Box>
                                        <Typography sx={{ fontWeight: 500, color: '#1f2937', fontSize: '12px' }}>
                                            {excludeTarget || '제외 대상'} - {excludeItem || '제외 항목'}
                                        </Typography>
                                        <Typography sx={{ color: '#6b7280', mt: 0.5, fontSize: '11px' }}>
                                            값: {excludeValue || '제외값'} ({minValue || '최소'}-{maxValue || '최대'})
                                        </Typography>
                                        <Typography sx={{ color: '#6b7280', mt: 0.5, fontSize: '11px' }}>
                                            사유: {excludeReason || '제외사유'}
                                        </Typography>
                                        {tags.length > 0 && (
                                            <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                {tags.map((tag) => (
                                                    <Chip key={tag} label={tag} size="small" sx={{ fontSize: '9px', height: 18 }} />
                                                ))}
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    <Typography sx={{ color: '#9ca3af', fontStyle: 'italic', fontSize: '11px' }}>
                                        입력된 정보가 없습니다
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* 푸터 */}
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    gap: 2,
                    p: 2.5,
                    borderTop: '1px solid #e5e7eb',
                    bgcolor: '#fafbfc'
                }}>
                    <Typography sx={{ fontSize: '11px', color: '#6b7280' }}>
                        필터를 적용하려면 저장 버튼을 클릭하세요
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1.5 }}>
                        <Button
                            onClick={onClose}
                            sx={{
                                textTransform: 'none',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#6b7280',
                                borderColor: '#d1d5db',
                                '&:hover': {
                                    borderColor: '#9ca3af',
                                    bgcolor: '#f3f4f6',
                                },
                            }}
                            variant="outlined"
                        >
                            취소
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            sx={{
                                textTransform: 'none',
                                fontSize: '12px',
                                fontWeight: 600,
                                bgcolor: '#3b82f6',
                                color: '#fff',
                                '&:hover': {
                                    bgcolor: '#2563eb',
                                },
                            }}
                            variant="contained"
                        >
                            저장
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default AddExcludeFilter;
