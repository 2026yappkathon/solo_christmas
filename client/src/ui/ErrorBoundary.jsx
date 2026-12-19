// 화면 하나가 렌더 중에 깨져도 앱 전체(하단 탭 포함)가 하얗게 죽지 않게 막는다.
// App.jsx 가 화면 이름을 key 로 감싸므로, 다른 화면으로 가면 새로 시작한다.
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // 삼키지 않고 콘솔에 남긴다 — 화면에는 안내만 보인다.
    console.error('화면 렌더 실패', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="stack" role="alert">
        <p className="error">이 화면을 불러오지 못했어요.</p>
        <a href="#/board">게임판으로</a>
      </section>
    );
  }
}
