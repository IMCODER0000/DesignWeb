import { useState } from "react";
import "./SimplePopup.css";

interface Item {
    id: number;
    title: string;
    category: string;
    status: "진행중" | "완료" | "대기";
    date: string;
}

const SimplePopup = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [items, setItems] = useState<Item[]>([
        { id: 1, title: "프로젝트 기획서 작성", category: "업무", status: "진행중", date: "2024/02/20" },
        { id: 2, title: "디자인 시안 검토", category: "업무", status: "완료", date: "2024/02/19" },
        { id: 3, title: "회의 준비", category: "일반", status: "대기", date: "2024/02/21" },
        { id: 4, title: "코드 리뷰", category: "개발", status: "진행중", date: "2024/02/20" },
        { id: 5, title: "문서 업데이트", category: "일반", status: "완료", date: "2024/02/18" },
    ]);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "일반"
    });
    const [activeTab, setActiveTab] = useState<"list" | "add">("list");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newItem: Item = {
            id: items.length + 1,
            title: formData.title,
            category: formData.category,
            status: "대기",
            date: new Date().toISOString().split('T')[0].replace(/-/g, '/')
        };
        setItems([...items, newItem]);
        setFormData({ title: "", description: "", category: "일반" });
        setActiveTab("list");
    };

    const deleteItem = (id: number) => {
        setItems(items.filter(item => item.id !== id));
    };

    const toggleStatus = (id: number) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const statuses: Array<"진행중" | "완료" | "대기"> = ["대기", "진행중", "완료"];
                const currentIndex = statuses.indexOf(item.status);
                const nextStatus = statuses[(currentIndex + 1) % statuses.length];
                return { ...item, status: nextStatus };
            }
            return item;
        }));
    };

    return (
        <div className="popup-page">
            <div className="popup-content">
                <div className="popup-intro">
                    <h1 className="popup-page-title">작업 관리</h1>
                    <p className="popup-page-desc">팝업에서 작업 목록을 확인하고 관리하세요</p>
                </div>
                
                <button className="add-button" onClick={() => { setIsOpen(true); setActiveTab("list"); }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 11l3 3L22 4"></path>
                        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                    </svg>
                    작업 목록 열기
                </button>
            </div>

            {isOpen && (
                <>
                    <div className="popup-overlay" onClick={() => setIsOpen(false)} />
                    <div className="popup-modal popup-modal-large">
                        <div className="popup-header">
                            <div className="popup-tabs">
                                <button
                                    type="button"
                                    className={`tab-btn ${activeTab === "list" ? "tab-btn-active" : ""}`}
                                    onClick={() => setActiveTab("list")}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="8" y1="6" x2="21" y2="6"></line>
                                        <line x1="8" y1="12" x2="21" y2="12"></line>
                                        <line x1="8" y1="18" x2="21" y2="18"></line>
                                        <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                        <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                        <line x1="3" y1="18" x2="3.01" y2="18"></line>
                                    </svg>
                                    작업 목록
                                </button>
                                <button
                                    type="button"
                                    className={`tab-btn ${activeTab === "add" ? "tab-btn-active" : ""}`}
                                    onClick={() => setActiveTab("add")}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="12" y1="5" x2="12" y2="19"></line>
                                        <line x1="5" y1="12" x2="19" y2="12"></line>
                                    </svg>
                                    새 작업
                                </button>
                            </div>
                            <button className="popup-close" onClick={() => setIsOpen(false)}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>

                        {activeTab === "list" ? (
                            <div className="popup-body">
                                <div className="list-header">
                                    <h3 className="list-title">전체 작업 ({items.length})</h3>
                                </div>
                                <div className="item-list">
                                    {items.map((item) => (
                                        <div key={item.id} className="item-card">
                                            <div className="item-main">
                                                <div className="item-info">
                                                    <h4 className="item-title">{item.title}</h4>
                                                    <div className="item-meta">
                                                        <span className="item-category">{item.category}</span>
                                                        <span className="item-date">{item.date}</span>
                                                    </div>
                                                </div>
                                                <div className="item-actions">
                                                    <button
                                                        className={`status-badge status-${item.status}`}
                                                        onClick={() => toggleStatus(item.id)}
                                                        title="상태 변경"
                                                    >
                                                        {item.status}
                                                    </button>
                                                    <button
                                                        className="action-btn action-delete"
                                                        onClick={() => deleteItem(item.id)}
                                                        title="삭제"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="popup-form">
                            <div className="form-group">
                                <label className="form-label">제목</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="제목을 입력하세요"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">카테고리</label>
                                <select
                                    className="form-select"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="일반">일반</option>
                                    <option value="업무">업무</option>
                                    <option value="개인">개인</option>
                                    <option value="긴급">긴급</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">설명</label>
                                <textarea
                                    className="form-textarea"
                                    placeholder="상세 내용을 입력하세요"
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                                <div className="popup-actions">
                                    <button type="button" className="btn-cancel" onClick={() => setActiveTab("list")}>
                                        취소
                                    </button>
                                    <button type="submit" className="btn-submit">
                                        추가하기
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default SimplePopup;
