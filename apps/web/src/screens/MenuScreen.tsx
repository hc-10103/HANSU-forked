import { useState, useCallback, useEffect, useRef } from "react";
import type { GameRecord } from "../game/types";
import { loadRecords, deleteRecord } from "../services/gameRecords";
import styles from "./MenuScreen.module.css";

interface MenuScreenProps {
  onStartGame: (cfg: {
    size: number;
    komi: number;
    aiMode: "none" | "black" | "white" | "katago-black" | "katago-white";
    playerColor: 1 | -1;
  }) => void;
  onLoadRecord: (record: GameRecord) => void;
}

/** Keeps setup local until start and paginates records to fit their available viewport slot. */
export default function MenuScreen({
  onStartGame,
  onLoadRecord,
}: MenuScreenProps) {
  const [config, setConfig] = useState({
    size: 9,
    komi: 7.5,
    aiMode: "none" as
      "none" | "black" | "white" | "katago-black" | "katago-white",
    playerColor: 1 as 1 | -1,
  });
  const [showConfig, setShowConfig] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [pageSize, setPageSize] = useState(1);
  const historyListRef = useRef<HTMLDivElement>(null);
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const currentPage = Math.min(historyPage, pageCount - 1);
  const visibleRecords = records.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  // Paginate by the actual list slot, including after rotation; controls never move below the viewport.
  useEffect(() => {
    const list = historyListRef.current;
    if (!showHistory || !list) return;
    const observer = new ResizeObserver(([entry]) => {
      setPageSize(Math.max(1, Math.floor((entry.contentRect.height + 8) / 80)));
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [showHistory]);

  /** Refreshes persisted records each time the history panel opens. */
  const openHistory = useCallback(() => {
    setRecords(loadRecords());
    setHistoryPage(0);
    setShowHistory(true);
  }, []);

  /** Deletes only the selected local record and refreshes the visible list. */
  const handleDelete = useCallback((id: string) => {
    deleteRecord(id);
    setRecords(loadRecords());
  }, []);

  return (
    <div
      className={styles.menu}
      data-view={showConfig ? "config" : showHistory ? "history" : "home"}
    >
      <header className={styles.menuHeader}>
        <strong>
          HANSU<span>.</span>
        </strong>
        <span>바둑 입문자를 위한 연습실</span>
      </header>
      <div className={styles.menuLayout}>
        <section className={styles.hero}>
          <h1 className={styles.menuTitle}>
            흑과 백,
            <br />
            한 수씩 <span>배워요.</span>
          </h1>
          <p className={styles.menuSub}>
            9줄·13줄·19줄 바둑판. 친구와 두거나 AI와 한 판 두어 보세요.
          </p>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.artGrid} />
            <div className={`${styles.artStone} ${styles.artBlack}`}>
              <span>
                ⌒ ⌒<small>ᴗ</small>
              </span>
            </div>
            <div className={`${styles.artStone} ${styles.artWhite}`}>
              <span>
                • •<small>ᴗ</small>
              </span>
            </div>
          </div>
          <div className={styles.heroTags}>
            <span>세 가지 바둑판</span>
            <span>표정 있는 바둑돌</span>
            <span>복기와 놓아보기</span>
            <span>SGF 저장</span>
          </div>
        </section>
        <section className={styles.menuContent} aria-label="대국실">
          {!showConfig && !showHistory && (
            <div className={styles.menuButtons}>
              <div className={styles.sectionIntro}>
                <h2>대국 방식 선택</h2>
                <p>대국 모드를 고르세요. 사활 문제는 곧 열려요.</p>
              </div>
              <button
                className={styles.menuBtn}
                onClick={() => {
                  setConfig((c) => ({ ...c, aiMode: "none" }));
                  setShowConfig(true);
                }}
              >
                <span className={styles.menuBtnIcon}>●</span>
                <span>
                  2인 대국<small>한 바둑판에서 번갈아 두기</small>
                </span>
              </button>
              <button className={styles.menuBtn} onClick={openHistory}>
                <span className={styles.menuBtnIcon}>◇</span>
                <span>
                  대국 기록<small>저장한 기보를 열어 한 수씩 복기</small>
                </span>
              </button>
              <button
                className={styles.menuBtn}
                onClick={() => {
                  setConfig((c) => ({ ...c, aiMode: "white", playerColor: 1 }));
                  setShowConfig(true);
                }}
              >
                <span className={styles.menuBtnIcon}>☆</span>
                <span>
                  기본 AI<small>브라우저에서 바로, 인터넷 필요 없음</small>
                </span>
              </button>
              <button
                className={styles.menuBtn}
                onClick={() => {
                  setConfig((c) => ({
                    ...c,
                    aiMode: "katago-white",
                    playerColor: 1,
                  }));
                  setShowConfig(true);
                }}
              >
                <span className={styles.menuBtnIcon}>⚡</span>
                <span>
                  KataGo<small>서버 엔진 사용, 더 강한 AI</small>
                </span>
              </button>
              <button className={styles.menuBtn} disabled>
                <span className={styles.menuBtnIcon}>◎</span>
                <span>
                  사활 문제<small>입문용 문제를 풀며 수읽기 연습</small>
                </span>
                <span className={styles.menuBadge}>준비 중</span>
              </button>
            </div>
          )}

          {showConfig && (
            <div className={styles.config}>
              <div className={styles.configTitle}>
                {config.aiMode === "none"
                  ? "새 대국"
                  : config.aiMode.startsWith("katago")
                    ? "KataGo 대국"
                    : "AI 대국"}
              </div>

              {config.aiMode !== "none" && (
                <div className={styles.configGroup}>
                  <span className={styles.configLabel}>내 돌</span>
                  <div className={styles.configOptions}>
                    <button
                      aria-pressed={config.playerColor === 1}
                      className={`${styles.configOpt} ${config.playerColor === 1 ? styles.configOptActive : ""}`}
                      onClick={() =>
                        setConfig((c) => ({ ...c, playerColor: 1 as const }))
                      }
                    >
                      <span className={`${styles.stoneDot} ${styles.stoneDotBlack}`} />
                      흑돌
                    </button>
                    <button
                      aria-pressed={config.playerColor === -1}
                      className={`${styles.configOpt} ${config.playerColor === -1 ? styles.configOptActive : ""}`}
                      onClick={() =>
                        setConfig((c) => ({ ...c, playerColor: -1 as const }))
                      }
                    >
                      <span className={`${styles.stoneDot} ${styles.stoneDotWhite}`} />
                      백돌
                    </button>
                  </div>
                </div>
              )}

              <div className={styles.configGroup}>
                <span className={styles.configLabel}>바둑판</span>
                <div className={styles.configOptions}>
                  {[9, 13, 19].map((s) => (
                    <button
                      key={s}
                      aria-pressed={config.size === s}
                      className={`${styles.configOpt} ${config.size === s ? styles.configOptActive : ""}`}
                      onClick={() => setConfig((c) => ({ ...c, size: s }))}
                    >
                      {s}줄
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.configGroup}>
                <span className={styles.configLabel}>덤</span>
                <div className={styles.configOptions}>
                  {[5.5, 6.5, 7.5].map((k) => (
                    <button
                      key={k}
                      aria-pressed={config.komi === k}
                      className={`${styles.configOpt} ${config.komi === k ? styles.configOptActive : ""}`}
                      onClick={() => setConfig((c) => ({ ...c, komi: k }))}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.configButtons}>
                <button
                  className={styles.configStart}
                  onClick={() => onStartGame(config)}
                >
                  대국 시작 →
                </button>
                <button
                  className={styles.configCancel}
                  onClick={() => setShowConfig(false)}
                >
                  뒤로
                </button>
              </div>
            </div>
          )}

          {showHistory && (
            <div className={styles.historyPanel}>
              <div className={styles.configTitle}>대국 기록</div>
              <div ref={historyListRef} className={styles.historyList}>
                {records.length === 0 ? (
                  <div className={styles.historyEmpty}>아직 저장된 대국이 없어요</div>
                ) : (
                  visibleRecords.map((rec) => (
                    <div key={rec.id} className={styles.historyItem}>
                      <button
                        className={styles.historyOpen}
                        onClick={() => onLoadRecord(rec)}
                        aria-label={`${rec.date} ${rec.size}줄 대국 열기`}
                      >
                        <span className={styles.historyInfo}>
                          <span>
                            {rec.size}줄 · {rec.date}
                          </span>
                          <span className={styles.historyResult}>
                            {rec.result}
                          </span>
                        </span>
                        <span className={styles.historyInfo}>
                          {rec.moves.length}수
                        </span>
                      </button>
                      <button
                        className={styles.historyDel}
                        onClick={() => handleDelete(rec.id)}
                        aria-label={`${rec.date} 대국 삭제`}
                      >
                        삭제
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className={styles.historyNavigation}>
                <button
                  className={styles.configCancel}
                  onClick={() => setShowHistory(false)}
                >
                  뒤로
                </button>
                <button
                  className={styles.pageButton}
                  aria-label="이전 페이지"
                  disabled={currentPage === 0}
                  onClick={() => setHistoryPage(currentPage - 1)}
                >
                  ←
                </button>
                <span aria-live="polite">
                  {currentPage + 1} / {pageCount}
                </span>
                <button
                  className={styles.pageButton}
                  aria-label="다음 페이지"
                  disabled={currentPage >= pageCount - 1}
                  onClick={() => setHistoryPage(currentPage + 1)}
                >
                  →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
      <footer className={styles.menuFooter}>
        <span>최근 50판까지 이 기기에 저장</span>
        <span>ItsMyGo 기반</span>
      </footer>
    </div>
  );
}
