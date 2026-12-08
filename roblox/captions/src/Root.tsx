import React from 'react';
import { Composition } from 'remotion';
import { CaptionedVideo, captionedSchemaDefaults } from './CaptionedVideo';

export const Root: React.FC = () => (
  <Composition
    id="CaptionedVideo"
    component={CaptionedVideo}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30}
    defaultProps={captionedSchemaDefaults}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(props.durationSec * 30) })}
  />
);
