import { Component, type ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'
import { homeHref } from './router.ts'

interface Props {
  children: ReactNode
}

/** Shown when a page's content cannot be fetched: offline, or a tab left open
    across a deploy that renamed the files. Reloading fixes the latter. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className={styles.message} role="alert">
        <h1>Không mở được trang này</h1>
        <p>Kiểm tra kết nối mạng rồi tải lại. Bài đang làm của bạn vẫn được giữ.</p>
        <div>
          <button type="button" onClick={() => window.location.reload()}>
            Tải lại
          </button>
          <a href={homeHref}>Về trang chọn đề</a>
        </div>
      </main>
    )
  }
}
