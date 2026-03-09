import { useState, useEffect, useRef } from "react";
import "./GridPagination.css";

type Status = "신규" | "검토중" | "보류" | "완료";

interface Row {
    initials: string;
    color: string;
    company: string;
    airport: string;
    date: string;
    time: string;
    amount: string;
    status: Status;
}

const allData: Row[] = [
    { initials: "노드", color: "#d0e8ff", company: "노드코퍼레이션",    airport: "김포국제공항",         date: "2024/01/10", time: "오후 05:06", amount: "₩250,000",    status: "신규" },
    { initials: "큐브", color: "#fde8c8", company: "큐베르토",          airport: "인천국제공항",         date: "2024/02/25", time: "오전 12:06", amount: "₩550,000",    status: "검토중" },
    { initials: "페퍼", color: "#ffd6d6", company: "페이퍼필라",        airport: "제주국제공항",         date: "2024/03/13", time: "오후 07:06", amount: "₩7,050,000",  status: "보류" },
    { initials: "그린", color: "#d6f5e3", company: "그린카멜레온",      airport: "김해국제공항",         date: "2024/04/20", time: "오후 05:06", amount: "₩1,250,000",  status: "완료" },
    { initials: "유아", color: "#e0d6ff", company: "유아이에잇",        airport: "대구국제공항",         date: "2024/05/10", time: "오전 06:07", amount: "₩11,250,000", status: "완료" },
    { initials: "라디", color: "#ffd6f0", company: "라디오디자인",      airport: "청주국제공항",         date: "2024/06/20", time: "오후 08:06", amount: "₩258,000",    status: "검토중" },
    { initials: "파이", color: "#d6eeff", company: "파이어아트스튜디오",airport: "무안국제공항",         date: "2024/07/13", time: "오전 02:06", amount: "₩5,678,000",  status: "완료" },
    { initials: "라모", color: "#ffe0d6", company: "라모션",            airport: "양양국제공항",         date: "2024/08/10", time: "오후 12:06", amount: "₩4,569,000",  status: "보류" },
    { initials: "소닉", color: "#d6f5f5", company: "소치닉",            airport: "울산공항",             date: "2024/09/30", time: "오전 05:07", amount: "₩2,579,000",  status: "완료" },
    { initials: "넥서", color: "#f5d6ff", company: "넥서스랩",          airport: "포항경주공항",         date: "2024/10/05", time: "오후 03:30", amount: "₩980,000",    status: "신규" },
    { initials: "블루", color: "#d6e8ff", company: "블루밍테크",        airport: "군산공항",             date: "2024/10/11", time: "오전 09:15", amount: "₩3,200,000",  status: "완료" },
    { initials: "스카", color: "#ffecd6", company: "스카이링크",        airport: "여수공항",             date: "2024/10/18", time: "오후 01:45", amount: "₩760,000",    status: "검토중" },
    { initials: "오픈", color: "#d6ffee", company: "오픈웨이브",        airport: "사천공항",             date: "2024/11/02", time: "오전 11:00", amount: "₩4,100,000",  status: "보류" },
    { initials: "클라", color: "#ffe8f5", company: "클라우드나인",      airport: "원주공항",             date: "2024/11/09", time: "오후 06:20", amount: "₩890,000",    status: "신규" },
    { initials: "데이", color: "#eeffd6", company: "데이터플로우",      airport: "인천국제공항",         date: "2024/11/15", time: "오전 07:50", amount: "₩6,340,000",  status: "완료" },
    { initials: "모션", color: "#d6f0ff", company: "모션웍스",          airport: "김포국제공항",         date: "2024/11/22", time: "오후 04:10", amount: "₩1,870,000",  status: "검토중" },
    { initials: "퓨처", color: "#ffd6d6", company: "퓨처포지",          airport: "제주국제공항",         date: "2024/12/01", time: "오전 08:30", amount: "₩9,500,000",  status: "보류" },
    { initials: "스마", color: "#d6ffe8", company: "스마트브릿지",      airport: "김해국제공항",         date: "2024/12/07", time: "오후 02:55", amount: "₩430,000",    status: "완료" },
    { initials: "픽셀", color: "#f5e8ff", company: "픽셀크래프트",      airport: "대구국제공항",         date: "2024/12/14", time: "오전 10:40", amount: "₩2,150,000",  status: "신규" },
    { initials: "에어", color: "#ffefd6", company: "에어소프트",        airport: "청주국제공항",         date: "2024/12/20", time: "오후 05:25", amount: "₩7,800,000",  status: "완료" },
    { initials: "딥스", color: "#d6ffff", company: "딥스페이스",        airport: "무안국제공항",         date: "2025/01/03", time: "오전 06:10", amount: "₩3,670,000",  status: "검토중" },
    { initials: "코드", color: "#ffd6ee", company: "코드팩토리",        airport: "양양국제공항",         date: "2025/01/10", time: "오후 11:30", amount: "₩520,000",    status: "보류" },
    { initials: "루프", color: "#e8ffd6", company: "루프스튜디오",      airport: "울산공항",             date: "2025/01/17", time: "오전 04:45", amount: "₩1,340,000",  status: "완료" },
    { initials: "클립", color: "#d6e0ff", company: "클립보드",          airport: "포항경주공항",         date: "2025/01/24", time: "오후 09:00", amount: "₩6,020,000",  status: "신규" },
    { initials: "제로", color: "#ffe8e8", company: "제로그래비티",      airport: "군산공항",             date: "2025/02/01", time: "오전 01:20", amount: "₩880,000",    status: "완료" },
];

const statusClass: Record<Status, string> = {
    신규:   "badge badge-new",
    검토중: "badge badge-review",
    보류:   "badge badge-hold",
    완료:   "badge badge-paid",
};

const ITEMS_PER_LOAD = 8;

const GridScroll = () => {
    const [displayedData, setDisplayedData] = useState<Row[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const observerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setDisplayedData(allData.slice(0, ITEMS_PER_LOAD));
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loading) {
                    loadMore();
                }
            },
            { threshold: 0.1 }
        );

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => observer.disconnect();
    }, [displayedData, hasMore, loading]);

    const loadMore = () => {
        setLoading(true);

        setTimeout(() => {
            const currentLength = displayedData.length;
            const nextData = allData.slice(currentLength, currentLength + ITEMS_PER_LOAD);

            if (nextData.length > 0) {
                setDisplayedData([...displayedData, ...nextData]);
            }

            if (currentLength + nextData.length >= allData.length) {
                setHasMore(false);
            }

            setLoading(false);
        }, 500);
    };

    return (
        <div className="page">
            <div className="table-wrap">
                <div className="table-header">
                    <h2 className="table-title">배송 현황</h2>
                    <span className="table-count">총 {allData.length}건 (표시: {displayedData.length}건)</span>
                </div>

                <table className="table">
                    <thead>
                    <tr>
                        <th>업체명</th>
                        <th>공항</th>
                        <th>배송일</th>
                        <th>시간</th>
                        <th>금액</th>
                        <th>상태</th>
                    </tr>
                    </thead>
                    <tbody>
                    {displayedData.map((row, index) => (
                        <tr key={`${row.company}-${index}`}>
                            <td>
                                <div className="company-cell">
                                    {row.company}
                                </div>
                            </td>
                            <td>{row.airport}</td>
                            <td>{row.date}</td>
                            <td>{row.time}</td>
                            <td>{row.amount}</td>
                            <td>
                                <span className={statusClass[row.status]}>{row.status}</span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                {hasMore && (
                    <div ref={observerRef} style={{ padding: "20px", textAlign: "center" }}>
                        {loading && <span style={{ color: "#a0aec0", fontSize: "14px" }}>로딩 중...</span>}
                    </div>
                )}

                {!hasMore && (
                    <div style={{ padding: "20px", textAlign: "center", color: "#a0aec0", fontSize: "14px" }}>
                        모든 데이터를 불러왔습니다
                    </div>
                )}
            </div>
        </div>
    );
};

export default GridScroll;
