import { Icon } from '../../ui/Icon.tsx'
import type { Mode } from '../model/session.ts'
import styles from './ModeSwitch.module.css'

interface Props {
  mode: Mode
  onChange: (mode: Mode) => void
  onRestart: () => void
}

export function ModeSwitch({ mode, onChange, onRestart }: Props) {
  return (
    <div className={styles.switch} role="group" aria-label="Chế độ làm bài">
      <button type="button" aria-pressed={mode === 'practice'} onClick={() => onChange('practice')}>
        <Icon name="pencil" size={18} />
        Luyện tập
      </button>
      <button type="button" aria-pressed={mode === 'exam'} onClick={() => onChange('exam')}>
        <Icon name="timer" size={18} />
        Thi thử
      </button>
      <button type="button" title="Xoá bài đang làm và xáo đề mới" onClick={onRestart}>
        <Icon name="reset" size={18} />
        Làm lại
      </button>
    </div>
  )
}
