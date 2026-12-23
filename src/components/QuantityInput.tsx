import { useEffect, useRef, useState } from 'react';
import { parseQuantityInput } from '../domain/calc';

interface Props {
  label: string;
  /** undefined = 未設定 */
  value: number | undefined;
  /** 回傳是否儲存成功 */
  onCommit: (quantity: number) => boolean;
  onClear: () => boolean;
  /** 緊湊模式：只顯示輸入框（規劃頁一行列用），± 與清除在展開區 */
  compact?: boolean;
  /** 未登記時輸入框佔位文字 */
  placeholder?: string;
}

/**
 * 數量編輯：覆蓋值輸入（停止輸入 500ms 或失焦提交）＋快速增減。
 * 空白不變成 0；清除紀錄是獨立操作。儲存成功才顯示勾勾。
 */
export function QuantityInput({ label, value, onCommit, onClear, compact = false, placeholder = '未設定' }: Props) {
  const [text, setText] = useState(value === undefined ? '' : String(value));
  const [state, setState] = useState<'idle' | 'saved' | 'error' | 'invalid'>('idle');
  const timer = useRef<number | undefined>(undefined);
  const focused = useRef(false);

  // 外部值變更（子更新母／匯入）時同步，未聚焦才覆寫輸入框
  useEffect(() => {
    if (!focused.current) setText(value === undefined ? '' : String(value));
  }, [value]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const flash = (s: 'saved' | 'error' | 'invalid') => {
    setState(s);
    window.setTimeout(() => setState('idle'), 2000);
  };

  const commitText = (raw: string) => {
    const parsed = parseQuantityInput(raw);
    if (!parsed.ok) {
      // 空白或格式錯誤都不寫入，恢復原值
      setText(value === undefined ? '' : String(value));
      if (parsed.reason === 'invalid') flash('invalid');
      return;
    }
    if (parsed.value === value) return;
    flash(onCommit(parsed.value) ? 'saved' : 'error');
  };

  const step = (delta: number) => {
    const next = Math.max((value ?? 0) + delta, 0);
    if (value === undefined && delta < 0) return;
    setText(String(next));
    flash(onCommit(next) ? 'saved' : 'error');
  };

  return (
    <span className={`qty ${compact ? 'qty-compact' : ''} ${state === 'saved' ? 'qty-saved' : ''}`}>
      {!compact && (
        <button type="button" className="qty-step" aria-label={`${label} 減少`} onClick={() => step(-1)}>
          −
        </button>
      )}
      <input
        className="qty-input"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={`${label} 持有量`}
        placeholder={placeholder}
        value={text}
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(e) => {
          setText(e.target.value);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => commitText(e.target.value), 500);
        }}
        onBlur={(e) => {
          focused.current = false;
          window.clearTimeout(timer.current);
          commitText(e.target.value);
        }}
      />
      {!compact && (
        <button type="button" className="qty-step" aria-label={`${label} 增加`} onClick={() => step(1)}>
          ＋
        </button>
      )}
      {!compact &&
        [10, 50].map((delta) => (
          <button
            key={delta}
            type="button"
            className="qty-quick"
            aria-label={`${label} 增加 ${delta}`}
            onClick={() => step(delta)}
          >
            +{delta}
          </button>
        ))}
      {!compact && value !== undefined && (
        <button
          type="button"
          className="qty-clear"
          aria-label={`${label} 清除紀錄（設為未設定）`}
          title="清除紀錄（設為未設定）"
          onClick={() => {
            setText('');
            flash(onClear() ? 'saved' : 'error');
          }}
        >
          清除
        </button>
      )}
      {state !== 'idle' && !(compact && state === 'saved') && (
        <span className="qty-feedback" aria-live="polite">
          {state === 'saved' && '✓ 已更新'}
          {state === 'error' && '儲存失敗，請重試'}
          {state === 'invalid' && '請輸入非負整數'}
        </span>
      )}
    </span>
  );
}
