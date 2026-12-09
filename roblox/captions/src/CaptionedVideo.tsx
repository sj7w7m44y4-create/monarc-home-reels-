// Viral "story" captions over a rendered episode: ALL CAPS, heavy white type with a thick black outline,
// two or three words at a time, mid-screen, the word being spoken lit yellow, each page popping in.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Img } from 'remotion';
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from '@remotion/captions';

export type CaptionedProps = { locationTag?: string; endCardSec?: number; video: string; captions: Caption[]; durationSec: number; combineMs: number; highlight: string; y: number; centerX: number };
export const captionedSchemaDefaults: CaptionedProps = { video: 'video.mp4', captions: [], durationSec: 1, combineMs: 650, highlight: '#FFE14D', y: 1190, centerX: 455 };

const useFont = () => {
  const [handle] = useState(() => delayRender('font'));
  useEffect(() => {
    const f = new FontFace('Montserrat', `url(${staticFile('Montserrat.ttf')}) format('truetype')`, { weight: '100 900' });
    const k = new FontFace('Kaushan', `url(${staticFile('KaushanScript.woff2')}) format('woff2')`);
    Promise.all([f.load(), k.load()]).then(([ff, kk]) => { (document.fonts as any).add(ff); (document.fonts as any).add(kk); continueRender(handle); }).catch(() => continueRender(handle));
  }, [handle]);
};

const Page: React.FC<{ page: TikTokPage; highlight: string; y: number; centerX: number }> = ({ page, highlight, y, centerX }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  const scale = interpolate(pop, [0, 1], [0.82, 1]);
  const isHuss = /huss/i.test(page.text);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: centerX - 400, width: 800, top: y - 140, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${scale * (isHuss ? 1.3 : 1)})`, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 88, lineHeight: 1.02, letterSpacing: 2, textTransform: 'uppercase', color: 'white', WebkitTextStroke: '14px black', paintOrder: 'stroke fill' as any, whiteSpace: 'pre-wrap', wordBreak: 'keep-all' }}>
          {page.tokens.map((tk, i) => {
            const active = nowMs >= tk.fromMs && nowMs < tk.toMs;
            return <span key={i} style={{ color: active || isHuss ? highlight : 'white' }}>{tk.text}</span>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};


const EndCard: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });
  const sp = (d: number) => spring({ frame: frame - d, fps, config: { damping: 14, stiffness: 170 } });
  const rise = (d: number) => ({ opacity: sp(d), transform: `translateY(${(1 - sp(d)) * 40}px)` });
  return (
    <AbsoluteFill style={{ backgroundColor: 'black', opacity: a, alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', textAlign: 'center', paddingRight: 150 }}>
      <Img src={staticFile('logo.png')} style={{ width: 780, marginTop: -170, transform: `scale(${interpolate(sp(0), [0, 1], [0.85, 1])})` }} />
      <div style={{ marginTop: -50, ...rise(5) }}>
        <div style={{ fontWeight: 900, fontSize: 52, color: 'white', textTransform: 'uppercase', letterSpacing: 1 }}>Clark County's #1 Roofer*</div>
        <div style={{ fontWeight: 700, fontStyle: 'italic', fontSize: 44, color: '#e0e0e0', marginTop: 10 }}>*according to my mom</div>
      </div>
      <div style={{ fontFamily: 'Kaushan', fontSize: 108, color: 'white', marginTop: 34, ...rise(11) }}>360-889-2532</div>
      <div style={{ marginTop: 22, ...rise(17) }}>
        <div style={{ display: 'inline-block', background: '#F5C542', color: 'black', fontWeight: 900, fontSize: 56, padding: '14px 30px', borderRadius: 18, textTransform: 'uppercase' }}>Free roof inspection</div>
        <div style={{ fontWeight: 700, fontSize: 42, color: 'white', marginTop: 26, lineHeight: 1.35 }}>Tap my profile to book<br />monarchome.com</div>
      </div>
    </AbsoluteFill>
  );
};

const LocationTag: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 13, stiffness: 180 } });
  const out = interpolate(frame, [75, 85], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 300, left: 0, width: 910, display: 'flex', justifyContent: 'center', opacity: out }}>
        <div style={{ transform: `scale(${p})`, display: 'flex', alignItems: 'center', gap: 16, background: 'white', borderRadius: 60, padding: '16px 36px 16px 26px', boxShadow: '0 8px 30px rgba(0,0,0,.35)', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, color: '#111' }}>
          <svg width="44" height="58" viewBox="0 0 24 32"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill="#e53935"/><circle cx="12" cy="12" r="4.6" fill="white"/></svg>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CaptionedVideo: React.FC<CaptionedProps> = ({ video, captions, combineMs, highlight, y, centerX, endCardSec, locationTag }) => {
  useFont();
  const { fps } = useVideoConfig();
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: combineMs, breakOnSilenceAfterMilliseconds: 100 });
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      <OffthreadVideo src={staticFile(video)} />
      {locationTag ? <Sequence from={0} durationInFrames={90} layout="none"><LocationTag text={locationTag} /></Sequence> : null}
      {pages.filter((pg) => !endCardSec || pg.startMs < endCardSec * 1000).map((page, i, arr) => {
        const next = arr[i + 1];
        const endMs = Math.min(next ? next.startMs : (endCardSec ? endCardSec * 1000 : Infinity), page.startMs + page.durationMs + 350);
        const from = Math.round((page.startMs / 1000) * fps);
        const dur = Math.max(1, Math.round(((endMs - page.startMs) / 1000) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <Page page={page} highlight={highlight} y={y} centerX={centerX} />
          </Sequence>
        );
      })}
      {endCardSec ? <Sequence from={Math.round(endCardSec * fps)} layout="none"><EndCard /></Sequence> : null}
    </AbsoluteFill>
  );
};
