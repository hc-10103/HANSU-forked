import { useState, useCallback } from 'react'
import { AI_LEVEL_LABELS } from '@hansu/shared'
import type { GameRecord } from '../game/types'
import { loadRecords, deleteRecord } from '../services/gameRecords'
import ui from '../components/ui/ui.module.css'
import TopBar from '../components/ui/TopBar'
import FaceStone from '../components/ui/FaceStone'
import styles from './RecordsScreen.module.css'

interface RecordSummary {
  title: string
  who: string | null
  stone: 'black' | 'white'
  mood: 'happy' | 'sad' | 'basic'
}

function summarize(rec: GameRecord): RecordSummary {
  const match = /^([BW])\+(.+)$/.exec(rec.result)
  const winner = match ? (match[1] === 'B' ? 1 : -1) : null
  const resign = match ? /^r/i.test(match[2]) : false
  const margin = match && !resign ? match[2] : null

  if (rec.opponent === 'ai' && rec.playerColor) {
    const who = `${rec.aiLevel ? `AI ${AI_LEVEL_LABELS[rec.aiLevel]}과` : 'AI와'} · 나는 ${rec.playerColor === 1 ? '흑' : '백'}`
    const stone = rec.playerColor === 1 ? 'black' : 'white'
    if (winner === null) {
      return { title: rec.result === 'Draw' ? '비겼어요' : '끝나지 않은 대국', who, stone, mood: 'basic' }
    }
    const won = winner === rec.playerColor
    const detail = resign ? (won ? 'AI 기권' : '기권') : `${margin}집 차이`
    return { title: `${won ? '이겼어요' : '졌어요'} · ${detail}`, who, stone, mood: won ? 'happy' : 'sad' }
  }

  const who = rec.opponent === 'friend' ? '친구와' : null
  if (winner === null) {
    return { title: rec.result === 'Draw' ? '무승부' : '끝나지 않은 대국', who, stone: 'black', mood: 'basic' }
  }
  const side = winner === 1 ? '흑' : '백'
  return {
    title: resign ? `${side} 기권승` : `${side} ${margin}집 승`,
    who,
    stone: winner === 1 ? 'black' : 'white',
    mood: 'happy',
  }
}

function shortDate(date: string): string {
  return date.replace(/:\d{2}$/, '')
}

interface RecordsScreenProps {
  onBack: () => void
  onOpen: (record: GameRecord) => void
}

export default function RecordsScreen({ onBack, onOpen }: RecordsScreenProps) {
  const [records, setRecords] = useState<GameRecord[]>(() => loadRecords())

  const handleDelete = useCallback((id: string) => {
    deleteRecord(id)
    setRecords(loadRecords())
  }, [])

  return (
    <div className={ui.screen}>
      <TopBar
        title="지난 대국"
        onBack={onBack}
        backLabel="시작 화면으로 돌아가기"
      />

      {records.length === 0 ? (
        <div className={styles.empty}>
          <FaceStone mood="thinking" size={64} />
          <p className={styles.emptyText}>아직 저장된 대국이 없어요</p>
        </div>
      ) : (
        <div className={styles.list}>
          {records.map((rec) => {
            const summary = summarize(rec)
            const meta = [summary.who, `${rec.size}줄`, `${rec.moves.length}수`].filter(Boolean).join(' · ')
            return (
              <div key={rec.id} className={`${ui.card} ${styles.item}`}>
                <button
                  type="button"
                  className={styles.openBtn}
                  onClick={() => onOpen(rec)}
                  aria-label={`${summary.title}, ${meta}, ${shortDate(rec.date)} 대국 열기`}
                >
                  <FaceStone size={36} color={summary.stone} mood={summary.mood} />
                  <span className={styles.info}>
                    <span className={styles.title}>{summary.title}</span>
                    <span className={styles.meta}>{meta}</span>
                    <span className={styles.date}>{shortDate(rec.date)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`${ui.btnText} ${styles.delBtn}`}
                  onClick={() => handleDelete(rec.id)}
                  aria-label={`${rec.date} 대국 삭제`}
                >
                  삭제
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
