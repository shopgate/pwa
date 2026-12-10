import { useEffect, useRef, useState } from 'react';
import { makeStyles } from '@shopgate/engage/styles';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { VisuallyHidden } from '@shopgate/engage/a11y/components';
import { i18n } from '@shopgate/engage/core/helpers';
import { useAppEventOnReturnFromBackground } from '@shopgate/engage/core/hooks';
import ResponsiveWidgetImage from '../../components/ResponsiveWidgetImage';
import { isHttpsUrl } from '../../helpers';
import type { Look } from './hooks';

const useStyles = makeStyles()(theme => ({
  root: {
    position: 'relative',
    overflow: 'hidden',
  },
  video: {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
  toggle: {
    position: 'absolute',
    right: theme.spacing(1.5),
    bottom: theme.spacing(1.5),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    padding: 0,
    border: 0,
    borderRadius: '50%',
    background: 'rgba(0, 0, 0, 0.6)',
    color: '#fff',
    fontSize: 24,
    cursor: 'pointer',
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
  },
}));

const playVideo = (video: HTMLVideoElement | null, onBlocked: () => void) => {
  video?.play()?.catch((error: Error) => {
    if (error?.name === 'NotAllowedError') onBlocked();
  });
};

const PLAY_ICON = 'M8 5v14l11-7z';
const PAUSE_ICON = 'M6 19h4V5H6v14zm8-14v14h4V5h-4z';

/** Props of the {@link LookMedia} component. */
interface LookMediaProps {
  /** The look whose picture or video is shown. */
  look: Look;
  /** The resolved corner radius as a CSS length. */
  borderRadius: string;
}

/**
 * Shows the video of a look, or its image when the look has no valid video.
 */
const LookMedia = ({ look, borderRadius }: LookMediaProps) => {
  const { classes, cx } = useStyles();
  const reduceMotion = useReduceMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(reduceMotion);
  const { url = '', altText = '' } = look.image ?? {};
  const hasVideo = !!look.videoUrl && isHttpsUrl(look.videoUrl);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
    observer.observe(video);

    return () => observer.disconnect();
  }, [hasVideo]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    if (isVisible && !isPaused) {
      playVideo(video, () => setIsPaused(true));
    } else {
      video.pause();
    }
  }, [isVisible, isPaused, look.videoUrl]);

  useEffect(() => {
    if (reduceMotion) setIsPaused(true);
  }, [reduceMotion]);

  useAppEventOnReturnFromBackground(() => {
    if (isVisible && !isPaused) playVideo(videoRef.current, () => setIsPaused(true));
  });

  const togglePlayback = () => {
    if (isPaused) playVideo(videoRef.current, () => setIsPaused(true));
    setIsPaused(!isPaused);
  };

  if (!hasVideo) {
    return (
      <ResponsiveWidgetImage
        className="widget__lookbook__image"
        src={url}
        alt={altText}
        aria-hidden={!altText}
        borderRadius={borderRadius}
      />
    );
  }

  return (
    <div className={cx(classes.root, 'widget__lookbook__video')} style={{ borderRadius }}>
      <video
        ref={videoRef}
        className={classes.video}
        src={look.videoUrl}
        poster={url}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      >
        <track kind="captions" />
      </video>
      {altText ? <VisuallyHidden>{altText}</VisuallyHidden> : null}
      <button
        type="button"
        className={cx(classes.toggle, 'widget__lookbook__video-toggle')}
        aria-label={i18n.text(isPaused ? 'page.lookbook.play_video' : 'page.lookbook.pause_video')}
        onClick={togglePlayback}
      >
        <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden focusable="false">
          <path fill="currentColor" d={isPaused ? PLAY_ICON : PAUSE_ICON} />
        </svg>
      </button>
    </div>
  );
};

export default LookMedia;
