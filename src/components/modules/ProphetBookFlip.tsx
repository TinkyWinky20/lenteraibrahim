import { useUiText } from '../../services/UiLanguageContext';
import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Side = 'left' | 'right' | 'mobile';
type Turn = { from: number; to: number; width: number; height: number; mobile: boolean; forward: boolean; progress: number; ready: boolean; strips: number; after?: () => void };
type Gesture = { pointer: number; x: number; y: number; target: number | null; corner: boolean; started: boolean };
export interface ProphetBookFlipRef { turnTo: (target: number, onFinished?: () => void) => void }
interface Props {
  page: number;
  lastPage: number;
  renderSide: (page: number, side: Side, interactive: boolean) => React.ReactNode;
  onCommit: (page: number) => void;
  onBusy: (busy: boolean) => void;
  onStart: () => void;
}
const STRIPS = 14;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

/* A hinged leaf with two faces and independently bent paper strips. The next spread
   is underneath; only the turning leaf moves. No external page-flip service. */
export const ProphetBookFlip = forwardRef<ProphetBookFlipRef, Props>(function ProphetBookFlip(
  { page, lastPage, renderSide, onCommit, onBusy, onStart }, ref
) {
  const uiText = useUiText();
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const active = useRef<Turn | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const pendingGoal = useRef<number | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);
  const cb = useRef({ onCommit, onBusy, onStart });
  cb.current = { onCommit, onBusy, onStart };

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const change = () => {
      if (active.current) complete(false);
      setMobile(media.matches);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    active.current = null;
    gesture.current = null;
  }, []);

  function paint(p: number) {
    const t = active.current;
    const node = stage.current;
    if (!t || !node) return;
    t.progress = clamp(p);
    if (!t.ready) return;
    const position = t.progress;
    // Curl is strongest in the middle, vanishing at the start and end.
    const bend = Math.sin(position * Math.PI) * 1.12;
    const sign = t.forward ? 1 : -1;
    const part = t.width / t.strips;
    let x = 0, z = 0;
    for (let i = 0; i < t.strips; i++) {
      const s = stripRefs.current[i];
      const theta = Math.PI * position + bend * ((i + 0.5) / t.strips - 0.5);
      if (s) {
        s.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${-sign * theta}rad)`;
        s.style.setProperty('--paper-light', String(Math.min(0.42, Math.abs(Math.sin(theta)) * (0.11 + i/t.strips * 0.16))));
      }
      x += sign * part * Math.cos(theta);
      z += part * Math.sin(theta);
    }
    if (!t.mobile) {
      const fromClosed = t.from === -1 ? -25 : 0;
      const toClosed = t.to === -1 ? -25 : 0;
      node.style.transform = `translateX(${fromClosed + (toClosed - fromClosed) * position}%)`;
    }
    node.style.setProperty('--fold-strength', String(Math.sin(position * Math.PI) * 0.42));
  }

  function complete(commit: boolean) {
    const t = active.current;
    cancelAnimationFrame(frame.current);
    pendingGoal.current = null;
    active.current = null;
    gesture.current = null;
    // React commits the new live spread and removes the temporary faces together.
    // Leave the final geometry in place until that commit's layout effect.
    setTurn(null);
    if (t && commit) cb.current.onCommit(t.to);
    cb.current.onBusy(false);
    if (t && commit) t.after?.();
  }

  function animateTo(goal: number) {
    const t = active.current;
    if (!t) return;
    if (!t.ready) { pendingGoal.current = goal; return; }
    pendingGoal.current = null;
    cancelAnimationFrame(frame.current);
    const start = t.progress;
    const length = Math.abs(goal - start);
    const duration = goal === 1 ? Math.max(230, 690 * length) : Math.max(160, 300 * length);
    let time = 0;
    const tick = (now: number) => {
      if (!active.current) return;
      if (!time) time = now;
      const u = clamp((now - time) / duration);
      const eased = u * u * (3 - 2 * u);
      paint(start + (goal - start) * eased);
      if (u < 1) frame.current = requestAnimationFrame(tick);
      else complete(goal === 1);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function begin(target: number, immediate: boolean, after?: () => void) {
    if (active.current || target === page || target < -1 || target > lastPage || !stage.current) return false;
    cb.current.onStart();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (immediate) { cb.current.onCommit(target); after?.(); }
      return false;
    }
    const box = stage.current.getBoundingClientRect();
    const t: Turn = {
      from: page, to: target, mobile, forward: target > page,
      width: box.width / (mobile ? 1 : 2), height: box.height, progress: 0,
      ready: false, strips: mobile ? 12 : STRIPS, after,
    };
    active.current = t;
    pendingGoal.current = immediate ? 1 : null;
    cb.current.onBusy(true);
    setTurn(t);
    return true;
  }

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    // Clear inline transforms only after the stable spread has been rendered.
    if (!turn) {
      node.removeAttribute('data-turn-ready');
      node.style.removeProperty('transform');
      node.style.removeProperty('--fold-strength');
      return;
    }
    let cancelled = false;
    let prepareFrame = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    // The live source remains unchanged and visible while the destination and
    // paper strips mount offscreen. Decode all the actual image elements and
    // give the compositor a frame before swapping layers.
    const images = [...node.querySelectorAll<HTMLImageElement>('.folio-underlay img, .folio-leaf img')];
    const decoded = Promise.allSettled(images.map(img => img.decode()));
    const timeoutPromise = new Promise<void>(resolve => { timeout = setTimeout(resolve,900); });
    void Promise.race([decoded, timeoutPromise]).then(() => {
      clearTimeout(timeout);
      if (cancelled || active.current !== turn) return;
      prepareFrame = requestAnimationFrame(() => {
        if (cancelled || active.current !== turn) return;
        turn.ready = true;
        paint(turn.progress);
        // Both the front and back are now ready before revealing the moving paper.
        node.setAttribute('data-turn-ready','true');
        const goal = pendingGoal.current;
        if (goal !== null) animateTo(goal);
      });
    });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      cancelAnimationFrame(prepareFrame);
    };
  }, [turn]);

  useImperativeHandle(ref, () => ({ turnTo(target, after) { begin(target, true, after); } }), [page, lastPage, mobile]);

  const pointerDown = (e: React.PointerEvent, corner: boolean, target: number | null) => {
    if (active.current || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (!corner && (!mobile || e.pointerType !== 'touch' || (e.target as Element).closest('button, a, input'))) return;
    if (corner) { e.preventDefault(); e.stopPropagation(); }
    gesture.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, target, corner, started: false };
    if (corner) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    }
  };
  const pointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.started) {
      if (Math.abs(dx) < 12 || (!g.corner && Math.abs(dx) < Math.abs(dy) * 1.45)) return;
      const target = g.target ?? page + (dx < 0 ? 1 : -1);
      if ((target > page && dx > 0) || (target < page && dx < 0)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (Math.abs(dx) >= 75) { gesture.current = null; begin(target, true); }
        return;
      }
      if (!begin(target, false)) { gesture.current = null; return; }
      g.target = target;
      g.started = true;
      if (!g.corner) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }
    }
    if (active.current) paint((active.current.forward ? -dx : dx) / active.current.width);
  };
  const pointerUp = (e: React.PointerEvent, cancelled = false) => {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    gesture.current = null;
    if (g.corner) e.stopPropagation();
    if (g.started && active.current) {
      const p = active.current.progress;
      animateTo(!cancelled && p >= .21 ? 1 : 0);
    } else if (!cancelled && g.corner && g.target !== null && Math.abs(e.clientX - g.x) < 12 && Math.abs(e.clientY - g.y) < 12) {
      begin(g.target, true);
    }
  };

  const current = turn?.from ?? page;
  const destination = turn?.to ?? page;
  const locked = !!turn;
  const fromClosed = current === -1;
  const leftPage = turn && !turn.mobile && !turn.forward ? destination : current;
  const rightPage = turn && !turn.mobile && turn.forward ? destination : current;
  const renderFace = (p: number, side: Side) => renderSide(p, side, false);

  return (
    <div className="folio-perspective">
      <div
        ref={stage}
        className={`folio-stage ${fromClosed ? 'folio-closed' : ''} ${turn ? 'folio-turning' : ''} ${mobile ? 'folio-mobile' : ''}`}
        data-flipping={locked}
        data-page={page}
        style={turn ? { height: turn.height, '--leaf-width': `${turn.width}px` } as React.CSSProperties : undefined}
        onPointerDown={e => pointerDown(e, false, null)}
        onPointerMove={pointerMove}
        onPointerUp={e => pointerUp(e)}
        onPointerCancel={e => pointerUp(e, true)}
      >
        <div className="folio-spread folio-live" inert={locked} aria-hidden={locked || undefined}>
          {mobile ? renderSide(page, 'mobile', !locked) : <>
            {renderSide(page, 'left', !locked)}
            {renderSide(page, 'right', !locked)}
          </>}
        </div>
        {turn && <div className="folio-spread folio-underlay" inert aria-hidden="true">
          {mobile ? renderSide(destination, 'mobile', false) : <>
            {renderSide(leftPage, 'left', false)}
            {renderSide(rightPage, 'right', false)}
          </>}
        </div>}
        {turn && <div className={`folio-leaf ${turn.forward ? 'folio-forward' : 'folio-backward'}`} aria-hidden="true" inert>
          {Array.from({ length: turn.strips }, (_, i) => {
            const part = turn.width / turn.strips;
            const frontIndex = turn.forward ? i : turn.strips - 1 - i;
            const backIndex = turn.strips - 1 - frontIndex;
            const frontSide = turn.mobile ? 'mobile' : turn.forward ? 'right' : 'left';
            const backSide = turn.mobile ? 'mobile' : turn.forward ? 'left' : 'right';
            return <div className="folio-segment" key={i} ref={node => { stripRefs.current[i] = node; }} style={{
              width: part + 0.55,
              left: turn.forward ? 0 : -part,
              transformOrigin: turn.forward ? 'left center' : 'right center',
            }}>
              <div className="folio-face folio-front">
                <div className="folio-face-content" style={{ width: turn.width, left: -part * frontIndex }}>{renderFace(turn.from, frontSide)}</div>
                <i className="folio-light"/>
              </div>
              <div className="folio-face folio-back">
                <div className="folio-face-content" style={{ width: turn.width, left: -part * backIndex }}>{renderFace(turn.to, backSide)}</div>
                <i className="folio-light"/>
              </div>
            </div>;
          })}
        </div>}
        {<>
          {page >= 0 && <button type="button" className="folio-corner folio-corner-prev" tabIndex={locked ? -1 : 0} aria-hidden={locked || undefined} aria-label="Balik sudut halaman sebelumnya"
            onPointerDown={e => pointerDown(e, true, page - 1)} onPointerMove={e => { e.stopPropagation(); pointerMove(e); }} onPointerUp={e => pointerUp(e)} onPointerCancel={e => pointerUp(e, true)}
            onClick={e => { if (e.detail === 0) begin(page - 1, true); }}><ChevronLeft size={18}/></button>}
          {page < lastPage && <button type="button" className="folio-corner folio-corner-next" tabIndex={locked ? -1 : 0} aria-hidden={locked || undefined} aria-label={uiText("Balik sudut halaman berikutnya")}
            onPointerDown={e => pointerDown(e, true, page + 1)} onPointerMove={e => { e.stopPropagation(); pointerMove(e); }} onPointerUp={e => pointerUp(e)} onPointerCancel={e => pointerUp(e, true)}
            onClick={e => { if (e.detail === 0) begin(page + 1, true); }}><ChevronRight size={18}/></button>}
        </>}
      </div>
    </div>
  );
});
