export interface TouchInputState {
  moveX: number;
  jumpDown: boolean;
  flameDown: boolean;
}

export const touchInputState: TouchInputState = {
  moveX: 0,
  jumpDown: false,
  flameDown: false,
};

export function resetTouchInput(): void {
  touchInputState.moveX = 0;
  touchInputState.jumpDown = false;
  touchInputState.flameDown = false;
}
