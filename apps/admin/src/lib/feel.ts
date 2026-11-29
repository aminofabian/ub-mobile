import * as Haptics from 'expo-haptics';

/**
 * The Admin app's sense of touch. Same vocabulary as the till: a selection tick for a choice, a light tap for a press
 * that did something, and a note only for the moments that deserve one. Fire and forget: a phone without haptics must
 * never fail the action it was answering.
 */
const fire = (run: () => Promise<void>): void => {
  void run().catch(() => undefined);
};

export const feel = {
  /** A press that opened or did something. */
  tap: () => fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A choice changed: a tab, a segment, a filter. */
  select: () => fire(() => Haptics.selectionAsync()),
  /** Something good landed. */
  success: () => fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Something needs a second look, or is about to be undone. */
  warn: () => fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
