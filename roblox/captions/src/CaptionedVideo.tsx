// Viral "story" captions over a rendered episode: ALL CAPS, heavy white type with a thick black outline,
// two or three words at a time, mid-screen, the word being spoken lit yellow, each page popping in.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Img } from 'remotion';
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from '@remotion/captions';

export type CaptionedProps = { endCardSec?: number; video: string; captions: Caption[]; durationSec: number; combineMs: number; highlight: string; y: number; centerX: number };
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
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const t2 = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ backgroundColor: 'black', opacity: a, alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat' }}>
      <Img src={staticFile('logo.png')} style={{ width: 980, transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`, marginTop: -200 }} />
      <div style={{ marginTop: -40, transform: `translateY(${(1 - t2) * 40}px)`, opacity: t2, textAlign: 'center' }}>
        <div style={{ fontFamily: 'Kaushan', fontSize: 120, color: 'white', marginBottom: 34, letterSpacing: 1 }}>360-409-3167</div>
        <div style={{ fontWeight: 900, fontSize: 74, color: '#F5C542', textTransform: 'uppercase', letterSpacing: 2 }}>Free roof inspection</div>
        <div style={{ fontWeight: 700, fontSize: 56, color: 'white', marginTop: 18, letterSpacing: 1 }}>monarchome.com</div>
      </div>
    </AbsoluteFill>
  );
};

export const CaptionedVideo: React.FC<CaptionedProps> = ({ video, captions, combineMs, highlight, y, centerX, endCardSec }) => {
  useFont();
  const { fps } = useVideoConfig();
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: combineMs, breakOnSilenceAfterMilliseconds: 100 });
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      <OffthreadVideo src={staticFile(video)} />
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const endMs = Math.min(next ? next.startMs : Infinity, page.startMs + page.durationMs + 350);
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
