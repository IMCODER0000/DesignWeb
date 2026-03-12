import "./main.css";
import {useNavigate} from "react-router-dom"
import {useState} from "react"
import WizardPopup from "../../wizard_popup/WizardPopup.tsx"
import WizardPopup2 from "../../wizard_popup/WizardPopup2.tsx"

// const items = Array.from({ length: 12 }, (_, i) => ({
//     id: i + 1,
//     title: `Card ${i + 1}`,
//     desc: "짧은 설명 텍스트입니다.",
//     tag: ["UI", "API", "Data", "Auth"][i % 4],
// }));



interface data {
    id: number;
    title: string;
    desc: string;
    tag: number;
    url: string;
}

const items: data[] = [
    {id:1,title:"그리드 페이징", desc:"그리드 -> 페이징 처리 페이지" ,tag:1, url:"/grid/pagination"},
    {id:2,title:"그리드 스크롤", desc:"그리드 -> 스크롤 처리 페이지" ,tag:2, url:"/grid/scroll"},
    {id:3,title:"단일 팝업", desc:"팝업 -> 단일 팝업 페이지" ,tag:3, url:"/popup"},
    {id:4,title:"검증필터 프로토 타입 페이지", desc:"검증필터 프로토 타입 페이지" ,tag:4, url:"/filter"},
    {id:7,title:"검출 패턴 관리 v2", desc:"도메인 변수명 적용 필터 페이지" ,tag:7, url:"/filter2"},
    {id:5,title:"마법사",   desc:"호그와트 - 그리핀도르",    tag:5, url:"/wizard"},
    {id:6,title:"마법사2",  desc:"검출 마법사 팝업 페이지",  tag:6, url:"/detection"},
    {id:8,title:"인스턴스 선택 Step", desc:"WizardStep2 — DB 클릭 시 스키마 패널 열림", tag:8, url:"/filter/instance-step"},
    {id:9,title:"인스턴스 선택 팝업", desc:"WizardPopup — 슬라이드업 팝업 형태",         tag:9, url:"/filter/instance-popup"},
    {id:10,title:"인스턴스+스키마 분할", desc:"왼쪽 인스턴스 / 오른쪽 스키마 항상 표시",  tag:10, url:"/filter/instance-split"},
]

const Main = () => {

    const navigate = useNavigate();
    const [isWizardOpen,  setIsWizardOpen]  = useState(false);
    const [isWizard2Open, setIsWizard2Open] = useState(false);



    return (
        <div className="page">

            <main className="main">
                <div className="title-area">
                    <p className="eyebrow">UI/UX Test</p>
                    <h1 className="title">시스템 목록</h1>
                    <p className="subtitle">총 {items.length}개의 카드가 있습니다.</p>
                    <button
                        className="wizard-button"
                        onClick={() => setIsWizardOpen(true)}
                    >
                        마법사 팝업 열기
                    </button>
                    <button
                        className="wizard-button"
                        onClick={() => setIsWizard2Open(true)}
                    >
                        마법사 팝업2 열기
                    </button>
                </div>

                <div className="grid">
                    {items.map((item) => (
                        <div key={item.id} className="card" onClick={()=>navigate(item.url)}>
                            <div className="card-top">
                                <span className="card-id">#{item.id}</span>
                                <span className="tag">{item.tag}</span>
                            </div>
                            <h2 className="card-title">{item.title}</h2>
                            <p className="card-desc">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </main>
            <WizardPopup
                open={isWizardOpen}
                onClose={() => setIsWizardOpen(false)}
            />
            <WizardPopup2
                open={isWizard2Open}
                onClose={() => setIsWizard2Open(false)}
            />
        </div>
    );
};

export default Main;