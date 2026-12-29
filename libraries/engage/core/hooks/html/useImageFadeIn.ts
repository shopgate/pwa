import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { makeStyles } from '@shopgate/engage/styles';

const FADE_IN: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const FADE_IN_DURATION = 200;

const loadedSources = new Set<string>();

const useStyles = makeStyles()({
  waiting: {
    opacity: 0,
  },
});

/**
 * Lets an image fade in once when it has loaded. An image that is already loaded shows at once.
 * @param imageRef The ref of the img element.
 * @param isEnabled Whether the image fades in.
 * @param isMainImage Tells whether an image must not wait for the fade, e.g. at the top of a page.
 * @returns The class name for the img element, undefined as soon as the image is shown.
 */
export const useImageFadeIn = (
  imageRef: RefObject<HTMLImageElement>,
  isEnabled: boolean,
  isMainImage?: (image: HTMLImageElement) => boolean
): string | undefined => {
  const { classes } = useStyles();
  const reduceMotion = useReduceMotion();
  const [isWaiting, setIsWaiting] = useState(true);
  const isHidden = isEnabled && isWaiting && !reduceMotion;

  useLayoutEffect(() => {
    const image = imageRef.current;

    if (!isHidden || !image) {
      return undefined;
    }

    const show = () => setIsWaiting(false);

    if (image.complete) {
      loadedSources.add(image.src);
    }

    if (loadedSources.has(image.src) || isMainImage?.(image)) {
      show();
      return undefined;
    }

    const fadeIn = () => {
      loadedSources.add(image.src);
      image.animate?.(FADE_IN, {
        duration: FADE_IN_DURATION,
        easing: 'ease-out',
      });
      show();
    };

    image.addEventListener('load', fadeIn);
    image.addEventListener('error', show);

    return () => {
      image.removeEventListener('load', fadeIn);
      image.removeEventListener('error', show);
    };
  }, [imageRef, isHidden, isMainImage]);

  return isHidden ? classes.waiting : undefined;
};
